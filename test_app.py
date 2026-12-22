import os
import tempfile
import unittest

import app as ledger


class LedgerApiTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.original_db = ledger.DB_PATH
        ledger.DB_PATH = os.path.join(self.tmp.name, "test.db")
        ledger.init_db()
        self.client = ledger.app.test_client()

    def tearDown(self):
        ledger.DB_PATH = self.original_db
        self.tmp.cleanup()

    def create_batch(self):
        return self.client.post("/api/batches", json={
            "product": "Potato",
            "farm": "Demo Farm",
            "location": "Nadia, West Bengal",
            "harvest": "2026-01-15",
            "price": "22.50",
        })

    def test_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["status"], "ok")

    def test_rejects_invalid_batch(self):
        response = self.client.post("/api/batches", json={"product": "  "})
        self.assertEqual(response.status_code, 400)

    def test_create_detail_and_event(self):
        created = self.create_batch()
        self.assertEqual(created.status_code, 201)
        batch_id = created.get_json()["id"]
        detail = self.client.get(f"/api/batches/{batch_id}")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.get_json()["batch"]["product"], "Potato")
        self.assertEqual(len(detail.get_json()["events"]), 1)

        event = self.client.post(f"/api/batches/{batch_id}/events", json={
            "stage": "Transported", "note": "Vehicle dispatched"
        })
        self.assertEqual(event.status_code, 201)
        self.assertEqual(len(self.client.get(f"/api/batches/{batch_id}").get_json()["events"]), 2)

    def test_rejects_unknown_or_malformed_batch(self):
        self.assertEqual(self.client.get("/api/batches/not-a-batch").status_code, 400)
        self.assertEqual(self.client.get("/api/batches/FTF-AAAAAAAAAAAA").status_code, 404)

    def test_qr_is_png(self):
        batch_id = self.create_batch().get_json()["id"]
        response = self.client.get(f"/api/batches/{batch_id}/qr")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, "image/png")
        self.assertTrue(response.data.startswith(b"\x89PNG"))

    def test_invalid_event_is_rejected(self):
        batch_id = self.create_batch().get_json()["id"]
        response = self.client.post(f"/api/batches/{batch_id}/events", json={
            "stage": "Forged", "note": "Invalid"
        })
        self.assertEqual(response.status_code, 400)


if __name__ == "__main__":
    unittest.main()
