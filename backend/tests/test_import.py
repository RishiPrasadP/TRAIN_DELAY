import io
import pytest

def test_admin_import_valid_stations_csv(client, admin_token):
    """Test admin CSV dataset import of valid stations."""
    csv_content = (
        "code,name,division,zone,platform_count\n"
        "TPJ_NW,Tiruchchirappalli Junction New,TPJ,SR,8\n"
        "DG_NW,Dindigul Junction New,MDU,SR,5\n"
    )
    files = {
        "file": ("stations.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")
    }
    data = {
        "dataset_type": "stations"
    }
    response = client.post(
        "/api/v1/admin/import/csv",
        files=files,
        data=data,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["status"] == "COMPLETED"
    assert res_data["total_rows"] == 2
    assert res_data["imported_rows"] == 2
    assert res_data["failed_rows"] == 0

def test_admin_import_invalid_csv_rejected(client, admin_token):
    """Test importing invalid records logs row-level errors without crashing."""
    csv_content = (
        "code,name,division,zone,platform_count\n"
        "TEN_NW,Tirunelveli Junction New,MDU,SR,5\n"
        ",Invalid Station Without Code,MDU,SR,5\n"
    )
    files = {
        "file": ("stations_with_error.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")
    }
    data = {
        "dataset_type": "stations"
    }
    response = client.post(
        "/api/v1/admin/import/csv",
        files=files,
        data=data,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["total_rows"] == 2
    assert res_data["imported_rows"] == 1
    assert res_data["failed_rows"] == 1
    assert "errors" in res_data
    assert len(res_data["errors"]) >= 1

def test_passenger_forbidden_from_import(client, passenger_token):
    """Test passengers cannot invoke data import endpoints."""
    csv_content = "code,name\nABC,Test\n"
    files = {
        "file": ("test.csv", io.BytesIO(csv_content.encode("utf-8")), "text/csv")
    }
    data = {"dataset_type": "stations"}
    response = client.post(
        "/api/v1/admin/import/csv",
        files=files,
        data=data,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 403

def test_list_import_jobs(client, admin_token):
    """Test admin fetching audit list of past import jobs."""
    response = client.get(
        "/api/v1/admin/import/jobs",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    assert isinstance(response.json(), list)
