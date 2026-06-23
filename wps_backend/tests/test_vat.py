import pytest
from datetime import date, timedelta
from decimal import Decimal
from fastapi.testclient import TestClient

from wps_backend.database import SessionLocal
from wps_backend.models import DBVATTransaction
from wps_backend.main import app
import wps_backend.vat_engine as vat_engine

client = TestClient(app)

@pytest.fixture(autouse=True)
def cleanup_vat_transactions():
    db = SessionLocal()
    db.query(DBVATTransaction).delete()
    db.commit()
    db.close()
    yield
    db = SessionLocal()
    db.query(DBVATTransaction).delete()
    db.commit()
    db.close()


def test_trn_validation():
    # Valid TRN
    assert vat_engine.validate_trn("100-123456789-12345-12345") is True
    assert vat_engine.validate_trn("100-987654321-00000-99999") is True
    
    # Invalid TRNs
    assert vat_engine.validate_trn("200-123456789-12345-12345") is False  # doesn't start with 100
    assert vat_engine.validate_trn("100-12345678-12345-12345") is False   # 8 instead of 9 digits in group 2
    assert vat_engine.validate_trn("100-123456789-1234-12345") is False   # 4 instead of 5 digits in group 3
    assert vat_engine.validate_trn("100-123456789-12345-1234") is False   # 4 instead of 5 digits in group 4
    assert vat_engine.validate_trn("1001234567891234512345") is False     # no hyphens
    assert vat_engine.validate_trn("") is False
    assert vat_engine.validate_trn(None) is False

    # Test TRN validation endpoint behavior
    payload = {
        "transaction_type": "recruitment",
        "description": "Recruitment Fees",
        "supplier_trn": "INVALID-TRN",
        "amount_aed": 10000.0,
        "supply_date": date.today().isoformat()
    }
    response = client.post("/api/v1/vat/transaction", json=payload)
    assert response.status_code == 400
    assert "Invalid Supplier TRN format" in response.json()["detail"]


def test_exempt_vs_taxable_categorisation():
    # Test Taxable Service
    payload_taxable = {
        "transaction_type": "recruitment",
        "description": "Recruitment agency onboarding fees",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 5000.0,
        "supply_date": date.today().isoformat()
    }
    res_taxable = client.post("/api/v1/vat/transaction", json=payload_taxable)
    assert res_taxable.status_code == 201
    data_taxable = res_taxable.json()
    assert data_taxable["transaction_type"] == "TAXABLE"
    assert data_taxable["vat_amount_aed"] == 250.0  # 5% of 5000
    assert data_taxable["total_aed"] == 5250.0

    # Test Exempt Service
    payload_exempt = {
        "transaction_type": "insurance",
        "description": "Premium payment for medical insurance",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 8000.0,
        "supply_date": date.today().isoformat()
    }
    res_exempt = client.post("/api/v1/vat/transaction", json=payload_exempt)
    assert res_exempt.status_code == 201
    data_exempt = res_exempt.json()
    assert data_exempt["transaction_type"] == "EXEMPT"
    assert data_exempt["vat_amount_aed"] == 0.0
    assert data_exempt["total_aed"] == 8000.0

    # Test Zero-Rated Service
    payload_zr = {
        "transaction_type": "export_training",
        "description": "Training services provided to UK entity",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 4000.0,
        "supply_date": date.today().isoformat()
    }
    res_zr = client.post("/api/v1/vat/transaction", json=payload_zr)
    assert res_zr.status_code == 201
    data_zr = res_zr.json()
    assert data_zr["transaction_type"] == "ZERO_RATED"
    assert data_zr["vat_amount_aed"] == 0.0
    assert data_zr["total_aed"] == 4000.0


def test_vat_calculation_precision():
    # Test float precision issues with a subtotal like 12345.67
    # 5% of 12345.67 is 617.2835 -> rounded to 617.28
    # Total = 12345.67 + 617.28 = 12962.95
    payload = {
        "transaction_type": "recruitment",
        "description": "HR Consultancy fees",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 12345.67,
        "supply_date": date.today().isoformat()
    }
    response = client.post("/api/v1/vat/transaction", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["vat_amount_aed"] == 617.28
    assert data["total_aed"] == 12962.95


def test_invoice_number_sequencing():
    today = date.today()
    payload = {
        "transaction_type": "recruitment",
        "description": "Transaction Line",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 1000.0,
        "supply_date": today.isoformat()
    }
    
    # Send 3 requests, expecting sequential invoice numbers
    res1 = client.post("/api/v1/vat/transaction", json=payload)
    res2 = client.post("/api/v1/vat/transaction", json=payload)
    res3 = client.post("/api/v1/vat/transaction", json=payload)
    
    assert res1.status_code == 201
    assert res2.status_code == 201
    assert res3.status_code == 201
    
    inv1 = res1.json()["invoice_number"]
    inv2 = res2.json()["invoice_number"]
    inv3 = res3.json()["invoice_number"]
    
    year = today.year
    month = today.month
    
    assert inv1 == f"INV-{year:04d}-{month:02d}-0001"
    assert inv2 == f"INV-{year:04d}-{month:02d}-0002"
    assert inv3 == f"INV-{year:04d}-{month:02d}-0003"


def test_vat_summary_report():
    today = date.today()
    month_str = today.strftime("%Y-%m-%d")[:7]
    
    # Post some transactions (both input and output)
    client.post("/api/v1/vat/transaction", json={
        "transaction_type": "recruitment",
        "direction": "INPUT",
        "description": "HR Consultant Invoice",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 10000.0,
        "supply_date": today.isoformat()
    })
    
    client.post("/api/v1/vat/transaction", json={
        "transaction_type": "insurance",
        "direction": "INPUT",
        "description": "Medical Insurance Premium",
        "supplier_trn": "100-123456789-12345-12345",
        "amount_aed": 5000.0,
        "supply_date": today.isoformat()
    })
    
    client.post("/api/v1/vat/transaction", json={
        "transaction_type": "recruitment",
        "direction": "OUTPUT",
        "description": "Training fees billed to client",
        "customer_trn": "100-987654321-00000-99999",
        "amount_aed": 20000.0,
        "supply_date": today.isoformat()
    })
    
    # Query summary report
    res = client.get(f"/api/v1/vat/summary?month={month_str}")
    assert res.status_code == 200
    summary = res.json()
    
    assert summary["month"] == month_str
    
    # Input VAT summary check
    # 10000.0 taxable -> 500.0 VAT
    # 5000.0 exempt -> 0.0 VAT
    # Total Input VAT = 500.0 AED
    input_sum = summary["input_vat_summary"]
    assert input_sum["taxable_subtotal_aed"] == 10000.0
    assert input_sum["exempt_subtotal_aed"] == 5000.0
    assert input_sum["vat_amount_aed"] == 500.0
    assert input_sum["total_aed"] == 15500.0
    
    # Output VAT summary check
    # 20000.0 taxable -> 1000.0 VAT
    # Total Output VAT = 1000.0 AED
    output_sum = summary["output_vat_summary"]
    assert output_sum["taxable_subtotal_aed"] == 20000.0
    assert output_sum["vat_amount_aed"] == 1000.0
    assert output_sum["total_aed"] == 21000.0
    
    # Net VAT liability check (Output VAT - Input VAT)
    # 1000.0 - 500.0 = 500.0 AED
    assert summary["net_vat_liability_aed"] == 500.0
