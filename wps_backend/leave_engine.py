import json
from datetime import date, timedelta
from typing import Optional, List
from sqlalchemy import or_
from sqlalchemy.orm import Session
from wps_backend.models import DBPublicHoliday

def calculate_annual_leave_accrual(hire_date: date, current_date: date) -> float:
    """
    Calculates pro-rated annual leave accrual as of current_date based on hire_date
    per UAE Labour Law:
    - Service < 6 months: 0 days
    - Service between 6 and 12 months: 2 calendar days per completed month
    - Service >= 12 months: 30 calendar days per year (2.5 days per completed month)
    """
    if current_date <= hire_date:
        return 0.0

    diff_years = current_date.year - hire_date.year
    diff_months = current_date.month - hire_date.month
    diff_days = current_date.day - hire_date.day

    total_months = diff_years * 12 + diff_months
    if diff_days < 0:
        total_months -= 1

    if total_months < 0:
        return 0.0

    if total_months < 6:
        return 0.0
    elif total_months < 12:
        return float(total_months * 2.0)
    else:
        return float(total_months * 2.5)


def calculate_sick_leave_pay_tiers(used_sick_days_this_year: float, requested_days: float) -> dict:
    """
    Categorizes sick leave request days into UAE Labour Law pay tiers (max 90 days/year):
    - Days 1-15: Full pay
    - Days 16-45: Half pay
    - Days 46-90: No pay
    - Days > 90: Rejected
    """
    if requested_days <= 0:
        return {"full_pay": 0.0, "half_pay": 0.0, "no_pay": 0.0, "rejected": 0.0}

    full_pay = 0.0
    half_pay = 0.0
    no_pay = 0.0
    rejected = 0.0

    remaining = requested_days
    current_used = used_sick_days_this_year

    while remaining > 0:
        step = min(remaining, 1.0)
        day_position = current_used + step

        if day_position <= 15.0:
            full_pay += step
        elif current_used >= 15.0 and day_position <= 45.0:
            half_pay += step
        elif current_used >= 45.0 and day_position <= 90.0:
            no_pay += step
        elif current_used >= 90.0:
            rejected += step
        else:
            # Handle boundary crossover
            if current_used < 15.0 < day_position:
                part1 = 15.0 - current_used
                part2 = day_position - 15.0
                full_pay += part1
                half_pay += part2
            elif current_used < 45.0 < day_position:
                part1 = 45.0 - current_used
                part2 = day_position - 45.0
                half_pay += part1
                no_pay += part2
            elif current_used < 90.0 < day_position:
                part1 = 90.0 - current_used
                part2 = day_position - 90.0
                no_pay += part1
                rejected += part2

        current_used += step
        remaining -= step

    return {
        "full_pay": round(full_pay, 2),
        "half_pay": round(half_pay, 2),
        "no_pay": round(no_pay, 2),
        "rejected": round(rejected, 2)
    }


def check_public_holiday_collision(
    start_date: date, 
    end_date: date, 
    region: str, 
    emirate: Optional[str], 
    db: Session
) -> List[dict]:
    """
    Checks if leave request overlaps with any registered public holidays in the region and/or emirate.
    """
    holidays = db.query(DBPublicHoliday).filter(
        DBPublicHoliday.region == region,
        DBPublicHoliday.date >= start_date,
        DBPublicHoliday.date <= end_date,
        or_(
            DBPublicHoliday.emirate == None,
            DBPublicHoliday.emirate == emirate
        )
    ).all()

    return [
        {
            "id": h.id,
            "name": h.name,
            "date": h.date.isoformat(),
            "region": h.region,
            "emirate": h.emirate
        }
        for h in holidays
    ]
