"""Local-only backend module to export the last N days of Firebase waitlist registrations
into an Excel (.xlsx) workbook with summary tables and embedded charts.
"""

from __future__ import annotations

import argparse
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import io
import os
from pathlib import Path
from typing import Any

import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore_v1.base_query import FieldFilter
import httpx
from openpyxl import Workbook
from openpyxl.chart import BarChart, PieChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

LOCAL_BACKEND_DIR = Path(__file__).resolve().parent
DEFAULT_SERVICE_ACCOUNT_PATHS = (
    LOCAL_BACKEND_DIR / "serviceAccountKey.json",
    LOCAL_BACKEND_DIR / "service.json",
)
FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "modelstry-b0354")
FIREBASE_WEB_API_KEY = os.environ.get(
    "FIREBASE_WEB_API_KEY", "AIzaSyB9WHOWwSrUvWzBDAUgmZVi--0mkC_XIZU"
)

HEADER_FILL = PatternFill(start_color="1A1A1E", end_color="1A1A1E", fill_type="solid")
HEADER_FONT = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
SUBHEADER_FILL = PatternFill(start_color="EFEFF4", end_color="EFEFF4", fill_type="solid")
ZEBRA_FILL = PatternFill(start_color="F9FAFB", end_color="F9FAFB", fill_type="solid")
TITLE_FONT = Font(name="Calibri", size=16, bold=True, color="111827")
SECTION_FONT = Font(name="Calibri", size=12, bold=True, color="111827")
KPI_LABEL_FONT = Font(name="Calibri", size=10, bold=True, color="6B7280")
KPI_VALUE_FONT = Font(name="Calibri", size=18, bold=True, color="111827")
BODY_FONT = Font(name="Calibri", size=10, color="1F2937")
THIN_BORDER = Border(
    left=Side(style="thin", color="E5E7EB"),
    right=Side(style="thin", color="E5E7EB"),
    top=Side(style="thin", color="E5E7EB"),
    bottom=Side(style="thin", color="E5E7EB"),
)


@dataclass
class WaitlistEntry:
    doc_id: str
    created_at: datetime | None
    full_name: str
    phone: str
    state: str
    city: str
    instagram: str
    hear_about: str
    status: str


def _resolve_service_account_path() -> Path | None:
    env_path = os.environ.get("FIREBASE_SERVICE_ACCOUNT_PATH") or os.environ.get(
        "GOOGLE_APPLICATION_CREDENTIALS"
    )
    if env_path:
        path = Path(env_path).expanduser()
        if not path.is_file():
            raise FileNotFoundError(
                f"Firebase service account key not found at '{path}'."
            )
        return path

    for candidate in DEFAULT_SERVICE_ACCOUNT_PATHS:
        if candidate.is_file():
            return candidate
    return None


def _get_firestore_client(cred_path: Path):
    if not firebase_admin._apps:
        cred = credentials.Certificate(str(cred_path))
        firebase_admin.initialize_app(cred)
    return firestore.client()


def _parse_timestamp(value: Any) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)
    if isinstance(value, str):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return dt.astimezone(timezone.utc) if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return None
    return None


def _extract_rest_field(fields: dict[str, Any], key: str) -> Any:
    raw = fields.get(key)
    if not isinstance(raw, dict):
        return ""
    if "stringValue" in raw:
        return raw["stringValue"]
    if "timestampValue" in raw:
        return raw["timestampValue"]
    if "integerValue" in raw:
        return raw["integerValue"]
    if "doubleValue" in raw:
        return raw["doubleValue"]
    if "booleanValue" in raw:
        return raw["booleanValue"]
    return ""


def _fetch_via_rest_api(cutoff: datetime) -> list[WaitlistEntry]:
    url = (
        f"https://firestore.googleapis.com/v1/projects/{FIREBASE_PROJECT_ID}"
        f"/databases/(default)/documents:runQuery?key={FIREBASE_WEB_API_KEY}"
    )
    payload = {
        "structuredQuery": {
            "from": [{"collectionId": "waitlist"}],
            "where": {
                "fieldFilter": {
                    "field": {"fieldPath": "createdAt"},
                    "op": "GREATER_THAN_OR_EQUAL",
                    "value": {"timestampValue": cutoff.isoformat().replace("+00:00", "Z")},
                }
            },
            "orderBy": [
                {"field": {"fieldPath": "createdAt"}, "direction": "DESCENDING"}
            ],
        }
    }

    resp = httpx.post(url, json=payload, timeout=20.0)
    if resp.status_code in (401, 403):
        raise PermissionError(
            "Firestore REST API denied read access (401/403). "
            "Add a Firebase Admin serviceAccountKey.json in local-backend/ "
            "(Project Settings -> Service Accounts -> Generate new private key)."
        )
    resp.raise_for_status()

    entries: list[WaitlistEntry] = []
    for item in resp.json():
        doc = item.get("document")
        if not doc:
            continue
        doc_name = doc.get("name", "")
        doc_id = doc_name.rsplit("/", 1)[-1] if doc_name else ""
        fields = doc.get("fields", {})
        entries.append(
            WaitlistEntry(
                doc_id=doc_id,
                created_at=_parse_timestamp(_extract_rest_field(fields, "createdAt")),
                full_name=str(_extract_rest_field(fields, "fullName")).strip(),
                phone=str(_extract_rest_field(fields, "phone")).strip(),
                state=str(_extract_rest_field(fields, "state")).strip(),
                city=str(_extract_rest_field(fields, "city")).strip(),
                instagram=str(_extract_rest_field(fields, "instagram")).strip(),
                hear_about=str(_extract_rest_field(fields, "hearAbout")).strip(),
                status=str(_extract_rest_field(fields, "status") or "pending").strip(),
            )
        )
    return entries


def fetch_recent_waitlist(days: int = 3) -> list[WaitlistEntry]:
    """Fetch waitlist registrations created in the last `days` days from Firestore."""
    if days < 1:
        raise ValueError("days must be at least 1")

    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    cred_path = _resolve_service_account_path()

    if cred_path is None:
        return _fetch_via_rest_api(cutoff)

    db = _get_firestore_client(cred_path)
    query = (
        db.collection("waitlist")
        .where(filter=FieldFilter("createdAt", ">=", cutoff))
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
    )

    entries: list[WaitlistEntry] = []
    for doc in query.stream():
        data = doc.to_dict() or {}
        entries.append(
            WaitlistEntry(
                doc_id=doc.id,
                created_at=_parse_timestamp(data.get("createdAt")),
                full_name=str(data.get("fullName") or "").strip(),
                phone=str(data.get("phone") or "").strip(),
                state=str(data.get("state") or "").strip(),
                city=str(data.get("city") or "").strip(),
                instagram=str(data.get("instagram") or "").strip(),
                hear_about=str(data.get("hearAbout") or "").strip(),
                status=str(data.get("status") or "pending").strip(),
            )
        )
    return entries


def _auto_fit_columns(ws, min_width: int = 12, max_width: int = 42) -> None:
    for col in ws.columns:
        col_letter = get_column_letter(col[0].column)
        longest = 0
        for cell in col:
            val = "" if cell.value is None else str(cell.value)
            longest = max(longest, len(val))
        ws.column_dimensions[col_letter].width = max(min_width, min(longest + 4, max_width))


def _write_summary_table(
    ws,
    start_row: int,
    start_col: int,
    title: str,
    headers: tuple[str, ...],
    rows: list[tuple[Any, ...]],
) -> tuple[int, int]:
    """Write a styled summary table and return (header_row, last_data_row)."""
    title_cell = ws.cell(row=start_row, column=start_col, value=title)
    title_cell.font = SECTION_FONT

    header_row = start_row + 1
    for offset, header in enumerate(headers):
        cell = ws.cell(row=header_row, column=start_col + offset, value=header)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="left" if offset == 0 else "right", vertical="center")
        cell.border = THIN_BORDER

    if not rows:
        empty_cell = ws.cell(row=header_row + 1, column=start_col, value="No data")
        empty_cell.font = BODY_FONT
        ws.cell(row=header_row + 1, column=start_col + len(headers) - 1, value=0).font = BODY_FONT
        return header_row, header_row + 1

    for row_idx, row_values in enumerate(rows, start=header_row + 1):
        for offset, val in enumerate(row_values):
            cell = ws.cell(row=row_idx, column=start_col + offset, value=val)
            cell.font = BODY_FONT
            cell.border = THIN_BORDER
            if (row_idx - header_row) % 2 == 0:
                cell.fill = ZEBRA_FILL
            cell.alignment = Alignment(
                horizontal="left" if isinstance(val, str) else "right",
                vertical="center",
            )

    return header_row, header_row + len(rows)


def _add_bar_chart(
    ws,
    title: str,
    y_title: str,
    header_row: int,
    last_row: int,
    label_col: int,
    value_col: int,
    anchor: str,
    width: float = 16,
    height: float = 9,
) -> None:
    chart = BarChart()
    chart.type = "col"
    chart.style = 10
    chart.title = title
    chart.y_axis.title = y_title
    chart.legend = None

    data_ref = Reference(ws, min_col=value_col, min_row=header_row, max_row=last_row)
    cats_ref = Reference(ws, min_col=label_col, min_row=header_row + 1, max_row=last_row)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)
    chart.width = width
    chart.height = height
    ws.add_chart(chart, anchor)


def _add_pie_chart(
    ws,
    title: str,
    header_row: int,
    last_row: int,
    label_col: int,
    value_col: int,
    anchor: str,
    width: float = 16,
    height: float = 9,
) -> None:
    chart = PieChart()
    chart.style = 10
    chart.title = title

    data_ref = Reference(ws, min_col=value_col, min_row=header_row, max_row=last_row)
    cats_ref = Reference(ws, min_col=label_col, min_row=header_row + 1, max_row=last_row)
    chart.add_data(data_ref, titles_from_data=True)
    chart.set_categories(cats_ref)

    chart.dataLabels = DataLabelList()
    chart.dataLabels.showPercent = True
    chart.dataLabels.showVal = True

    chart.width = width
    chart.height = height
    ws.add_chart(chart, anchor)


def build_waitlist_workbook(entries: list[WaitlistEntry], days: int = 3) -> Workbook:
    """Build an Excel workbook with raw registrations and a summary/plots sheet."""
    wb = Workbook()

    # --- Sheet 1: Registrations ---
    ws_data = wb.active
    ws_data.title = "Registrations"
    ws_data.views.sheetView[0].showGridLines = True

    headers = [
        "ID",
        "Registered At (UTC)",
        "Date (UTC)",
        "Full Name",
        "Phone",
        "State",
        "City",
        "Instagram",
        "How They Heard",
        "Status",
    ]

    for col_idx, header in enumerate(headers, start=1):
        cell = ws_data.cell(row=1, column=col_idx, value=header)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="left", vertical="center")
        cell.border = THIN_BORDER
    ws_data.row_dimensions[1].height = 24
    ws_data.freeze_panes = "A2"

    for row_idx, entry in enumerate(entries, start=2):
        ts_str = entry.created_at.strftime("%Y-%m-%d %H:%M:%S") if entry.created_at else ""
        date_str = entry.created_at.strftime("%Y-%m-%d") if entry.created_at else ""
        values = [
            entry.doc_id,
            ts_str,
            date_str,
            entry.full_name,
            entry.phone,
            entry.state,
            entry.city,
            entry.instagram,
            entry.hear_about or "Unspecified",
            entry.status,
        ]
        for col_idx, val in enumerate(values, start=1):
            cell = ws_data.cell(row=row_idx, column=col_idx, value=val)
            cell.font = BODY_FONT
            cell.border = THIN_BORDER
            if row_idx % 2 == 1:
                cell.fill = ZEBRA_FILL
            cell.alignment = Alignment(horizontal="left", vertical="center")

    if entries:
        ws_data.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{len(entries) + 1}"
    _auto_fit_columns(ws_data)

    # --- Sheet 2: Summary & Plots ---
    ws_summary = wb.create_sheet(title="Summary & Plots")
    ws_summary.views.sheetView[0].showGridLines = True

    now_utc = datetime.now(timezone.utc)
    ws_summary["A1"] = f"Modelstry Pre-Registration Report (Last {days} Days)"
    ws_summary["A1"].font = TITLE_FONT
    ws_summary["A2"] = f"Generated: {now_utc.strftime('%Y-%m-%d %H:%M:%S UTC')}"
    ws_summary["A2"].font = KPI_LABEL_FONT

    # KPI Cards
    unique_states = len({e.state for e in entries if e.state})
    unique_cities = len({(e.state, e.city) for e in entries if e.city})
    kpis = [
        ("Total Registrations", len(entries)),
        ("Unique States", unique_states),
        ("Unique Cities", unique_cities),
    ]
    for idx, (label, val) in enumerate(kpis):
        col = 1 + idx * 2
        lbl_cell = ws_summary.cell(row=4, column=col, value=label)
        lbl_cell.font = KPI_LABEL_FONT
        lbl_cell.fill = SUBHEADER_FILL
        lbl_cell.border = THIN_BORDER
        val_cell = ws_summary.cell(row=5, column=col, value=val)
        val_cell.font = KPI_VALUE_FONT
        val_cell.fill = SUBHEADER_FILL
        val_cell.border = THIN_BORDER

    # 1. Daily Registrations (fill all N days so the chart shows zero-count days too)
    day_counts = Counter(
        e.created_at.strftime("%Y-%m-%d") for e in entries if e.created_at is not None
    )
    daily_rows: list[tuple[str, int]] = []
    for offset in range(days - 1, -1, -1):
        d_str = (now_utc - timedelta(days=offset)).strftime("%Y-%m-%d")
        daily_rows.append((d_str, day_counts.get(d_str, 0)))

    daily_hdr, daily_end = _write_summary_table(
        ws_summary,
        start_row=7,
        start_col=1,
        title="Registrations by Day",
        headers=("Date (UTC)", "Count"),
        rows=daily_rows,
    )
    _add_bar_chart(
        ws_summary,
        title=f"Daily Registrations (Last {days} Days)",
        y_title="Registrations",
        header_row=daily_hdr,
        last_row=daily_end,
        label_col=1,
        value_col=2,
        anchor="E7",
    )

    # 2. Acquisition Channel Breakdown
    channel_counts = Counter((e.hear_about or "Unspecified") for e in entries)
    channel_rows = channel_counts.most_common()
    chan_start_row = daily_end + 3
    chan_hdr, chan_end = _write_summary_table(
        ws_summary,
        start_row=chan_start_row,
        start_col=1,
        title="How Users Heard About Modelstry",
        headers=("Channel", "Count"),
        rows=channel_rows,
    )
    _add_pie_chart(
        ws_summary,
        title="Acquisition Channels",
        header_row=chan_hdr,
        last_row=chan_end,
        label_col=1,
        value_col=2,
        anchor="E24",
    )

    # 3. Top States Breakdown
    state_counts = Counter((e.state or "Unspecified") for e in entries)
    state_rows = state_counts.most_common(15)
    state_start_row = chan_end + 3
    state_hdr, state_end = _write_summary_table(
        ws_summary,
        start_row=state_start_row,
        start_col=1,
        title="Top States (Up to 15)",
        headers=("State", "Count"),
        rows=state_rows,
    )
    _add_bar_chart(
        ws_summary,
        title="Registrations by State (Top 15)",
        y_title="Registrations",
        header_row=state_hdr,
        last_row=state_end,
        label_col=1,
        value_col=2,
        anchor="E41",
    )

    # 4. Top Cities Breakdown
    city_counts = Counter(
        f"{e.city}, {e.state}" if e.city and e.state else (e.city or "Unspecified")
        for e in entries
    )
    city_rows = city_counts.most_common(15)
    city_start_row = state_end + 3
    city_hdr, city_end = _write_summary_table(
        ws_summary,
        start_row=city_start_row,
        start_col=1,
        title="Top Cities (Up to 15)",
        headers=("City, State", "Count"),
        rows=city_rows,
    )
    _add_bar_chart(
        ws_summary,
        title="Registrations by City (Top 15)",
        y_title="Registrations",
        header_row=city_hdr,
        last_row=city_end,
        label_col=1,
        value_col=2,
        anchor="E58",
    )

    ws_summary.column_dimensions["A"].width = 34
    ws_summary.column_dimensions["B"].width = 14
    ws_summary.column_dimensions["C"].width = 20
    ws_summary.column_dimensions["E"].width = 18

    return wb


def generate_waitlist_spreadsheet_bytes(days: int = 3, mock: bool = False) -> bytes:
    """Fetch waitlist data (or mock data) and return the generated .xlsx bytes."""
    entries = _generate_mock_entries(days) if mock else fetch_recent_waitlist(days=days)
    wb = build_waitlist_workbook(entries, days=days)
    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()


def _generate_mock_entries(days: int = 3) -> list[WaitlistEntry]:
    now = datetime.now(timezone.utc)
    samples = [
        ("Ava Thompson", "(310) 555-0142", "California", "Los Angeles", "@avathompson", "Social Media Ad (Instagram/TikTok)", 4),
        ("Liam Patel", "(212) 555-0199", "New York", "New York City", "@liampatel", "Friends / Word of Mouth", 9),
        ("Sophia Chen", "(415) 555-0174", "California", "San Francisco", "@sophiachen", "Creative Community / Forum", 18),
        ("Noah Brooks", "(512) 555-0118", "Texas", "Austin", "@noahbrooks", "Search Engine", 26),
        ("Maya Rodriguez", "(305) 555-0165", "Florida", "Miami", "@mayarod", "Social Media Ad (Instagram/TikTok)", 31),
        ("Ethan Kim", "(312) 555-0123", "Illinois", "Chicago", "@ethankim", "Friends / Word of Mouth", 44),
        ("Chloe Bennett", "(206) 555-0188", "Washington", "Seattle", "@chloeb", "Social Media Ad (Instagram/TikTok)", 53),
        ("Lucas Wright", "(404) 555-0155", "Georgia", "Atlanta", "@lucasw", "Other", 61),
    ]
    entries: list[WaitlistEntry] = []
    for idx, (name, phone, state, city, ig, hear, hours_ago) in enumerate(samples, start=1):
        if hours_ago <= days * 24:
            entries.append(
                WaitlistEntry(
                    doc_id=f"mock_{idx:03d}",
                    created_at=now - timedelta(hours=hours_ago),
                    full_name=name,
                    phone=phone,
                    state=state,
                    city=city,
                    instagram=ig,
                    hear_about=hear,
                    status="pending",
                )
            )
    return entries


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Export the last N days of Firebase waitlist registrations to an Excel spreadsheet with plots."
    )
    parser.add_argument("--days", type=int, default=3, help="Number of past days to fetch (default: 3)")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parent / "waitlist-last-3-days.xlsx",
        help="Output .xlsx file path",
    )
    parser.add_argument(
        "--mock",
        action="store_true",
        help="Use mock data instead of querying Firebase (for testing the spreadsheet & plots)",
    )
    args = parser.parse_args()

    data = generate_waitlist_spreadsheet_bytes(days=args.days, mock=args.mock)
    args.out.write_bytes(data)
    print(f"Saved spreadsheet to {args.out} ({len(data)} bytes)")


if __name__ == "__main__":
    main()

