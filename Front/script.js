const form = document.getElementById("studentForm");
const saveBtn = document.getElementById("saveBtn");
const msg = document.getElementById("msg");

// Live validation check
form.addEventListener("input", () => {
  if (isFormValid()) {
    saveBtn.disabled = false;
    saveBtn.classList.add("active");
  } else {
    saveBtn.disabled = true;
    saveBtn.classList.remove("active");
  }
});

// Check if all form fields are valid
function isFormValid() {
  const nameRegex = /^[A-Za-z ]+$/;
  const phoneRegex = /^[0-9]{10}$/;

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const father = document.getElementById("father").value.trim();
  const mother = document.getElementById("mother").value.trim();
  const dob = document.getElementById("dob").value;
  const semester = document.getElementById("semester").value;
  const dept = document.getElementById("department").value;
  const currAdd = document.getElementById("currentAddress").value.trim();
  const permAdd = document.getElementById("permanentAddress").value.trim();
  const totalMarks = document.getElementById("totalMarks").value.trim();

  const marksValid =
    totalMarks !== "" && !isNaN(totalMarks) && totalMarks >= 0 && totalMarks <= 500;

  return (
    nameRegex.test(name) &&
    phoneRegex.test(phone) &&
    email.length > 5 &&
    nameRegex.test(father) &&
    nameRegex.test(mother) &&
    dob &&
    semester >= 1 &&
    semester <= 8 &&
    dept !== "" &&
    currAdd.length >= 10 &&
    permAdd.length >= 10 &&
    marksValid
  );
}

// ------- Grade from Total Marks (0–500) -------
// A: 450–500, B: 400–449, C: 350–399, D: 300–349, F: <300
function getGradeFromTotal(total) {
  if (total >= 450 && total <= 500) return "A";
  if (total >= 400) return "B";
  if (total >= 350) return "C";
  if (total >= 300) return "D";
  return "F";
}

// Helper to map a value linearly from one range to another
function mapRange(x, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMin;
  const clamped = Math.min(Math.max(x, inMin), inMax);
  const ratio = (clamped - inMin) / (inMax - inMin);
  return outMin + ratio * (outMax - outMin);
}

// ------- Approximate Percentile from Total Marks -------
// Piecewise mapping aligned with grade bands.
// 450–500 → 95–99
// 400–449 → 85–94
// 350–399 → 70–84
// 300–349 → 55–69
// 0–299   → 20–54
function getApproxPercentile(total) {
  if (total >= 450) return Math.round(mapRange(total, 450, 500, 95, 99));
  if (total >= 400) return Math.round(mapRange(total, 400, 449, 85, 94));
  if (total >= 350) return Math.round(mapRange(total, 350, 399, 70, 84));
  if (total >= 300) return Math.round(mapRange(total, 300, 349, 55, 69));
  return Math.round(mapRange(total, 0, 299, 20, 54));
}

// Handle form submission
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const totalMarksVal = parseInt(document.getElementById("totalMarks").value);
  if (isNaN(totalMarksVal) || totalMarksVal < 0 || totalMarksVal > 500) {
    msg.textContent = "❌ Total marks must be between 0 and 500.";
    msg.style.color = "red";
    return;
  }

  const computedGrade = getGradeFromTotal(totalMarksVal);
  const approxPercentile = getApproxPercentile(totalMarksVal);

  const studentData = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    father_name: document.getElementById("father").value.trim(),
    mother_name: document.getElementById("mother").value.trim(),
    dob: document.getElementById("dob").value,
    semester: parseInt(document.getElementById("semester").value),
    total_marks: totalMarksVal,
    department: document.getElementById("department").value,
    current_address: document.getElementById("currentAddress").value.trim(),
    permanent_address: document.getElementById("permanentAddress").value.trim(),
    grade: computedGrade,          // optional for backend
    percentile: approxPercentile   // optional for backend
  };

  try {
    const res = await fetch("http://127.0.0.1:5000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(studentData),
    });

    const data = await res.json();
    if (data.status === "success") {
      msg.textContent =
        `✅ Student registered successfully! | Grade: ${computedGrade} | Percentile: ${approxPercentile}`;
      msg.style.color = computedGrade === "F" ? "red" : "green";
      form.reset();
      saveBtn.disabled = true;
      saveBtn.classList.remove("active");
    } else {
      msg.textContent = "❌ Error: " + (data.error || "Something went wrong");
      msg.style.color = "red";
    }
  } catch (err) {
    msg.textContent = "❌ Cannot connect to server.";
    msg.style.color = "red";
  }
});

/* 🌙 Dark/Light Mode Toggle with Memory */
const themeToggle = document.getElementById("themeToggle");
let darkMode = localStorage.getItem("theme") === "dark";

if (darkMode) {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  darkMode = !darkMode;
  document.body.classList.toggle("dark", darkMode);
  themeToggle.textContent = darkMode ? "☀️" : "🌙";
  localStorage.setItem("theme", darkMode ? "dark" : "light");
});
