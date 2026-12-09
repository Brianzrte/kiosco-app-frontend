import runpy
import unittest
from pathlib import Path

gate = runpy.run_path(str(Path(__file__).with_name("issue-status.py")))

class GateTest(unittest.TestCase):
    def test_decisions_are_bound_to_content_identity_and_open_issue(self):
        issue = dict(url="repo/issues/4", title="Venta", body="un carrito", state="open")
        digest = gate["revision"](issue)
        def decision(command, who, association):
            return dict(body=f"/kiosco {command} {digest}", user=dict(id=who, type="User"), author_association=association)
        review = decision("listo", 123, "COLLABORATOR")
        request = decision("implementar", 36641255, "OWNER")
        ready = lambda obj, cs: gate["evaluate"](obj, cs)["listo"]
        self.assertTrue(ready(issue, [review, request]))
        for comments in ([review], [request], [decision("listo", 123, "NONE"), request],
                         [review, decision("implementar", 123, "COLLABORATOR")]):
            self.assertFalse(ready(issue, comments))
        for fields in (dict(body="dos carritos"), dict(title="Compra"), dict(url="repo/issues/5"),
                       dict(state="closed"), dict(pull_request={})):
            self.assertFalse(ready(dict(issue, **fields), [review, request]))

if __name__ == "__main__":
    unittest.main()
