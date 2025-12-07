from flask import Flask, request, jsonify
from flask_cors import CORS
import json, os, re

app = Flask(__name__)
CORS(app)

DATA_FILE = "students.json"

def load_data():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def save_data(data):
    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=4)

@app.route("/register", methods=["POST"])
def register_student():
    student = request.get_json()

    # --- Server-side validation ---
    name_pattern = re.compile(r"^[A-Za-z ]+$")
    phone_pattern = re.compile(r"^[0-9]{10}$")

    required_fields = [
        "name", "phone", "email", "father_name", "mother_name",
        "dob", "semester", "department", "current_address", "permanent_address"
    ]
    for field in required_fields:
        if not student.get(field):
            return jsonify({"status": "error", "error": f"Missing {field}"}), 400

    if not name_pattern.match(student["name"]):
        return jsonify({"status": "error", "error": "Invalid name"}), 400
    if not phone_pattern.match(student["phone"]):
        return jsonify({"status": "error", "error": "Invalid phone"}), 400
    if not name_pattern.match(student["father_name"]) or not name_pattern.match(student["mother_name"]):
        return jsonify({"status": "error", "error": "Invalid parent names"}), 400

    # --- Save to JSON ---
    data = load_data()
    student["id"] = len(data) + 1
    data.append(student)
    save_data(data)

    return jsonify({"status": "success"}), 200

if __name__ == "__main__":
    app.run(debug=True)
