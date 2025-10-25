const habits = [
  "Wake up at 5am",
  "Listening 5m",
  "Reading 5m",
  "Study Listening",
  "Study Reading",
  "Daily Dictation"
];

const daysInMonth = 31;
const table = document.getElementById("habitTable");

// Khởi tạo dữ liệu nếu chưa có
let habitData = JSON.parse(localStorage.getItem("habitData")) || {};
habits.forEach(habit => {
  if (!habitData[habit]) {
    habitData[habit] = Array(daysInMonth).fill(false);
  }
});

// Tạo bảng HTML
function renderTable() {
  table.innerHTML = "";

  // Header
  const headerRow = document.createElement("tr");
  headerRow.innerHTML = `<th>Thói quen</th>`;
  for (let i = 1; i <= daysInMonth; i++) {
    headerRow.innerHTML += `<th>${i}</th>`;
  }
  headerRow.innerHTML += `<th>Tổng</th><th>Tiến độ</th>`;
  table.appendChild(headerRow);

  // Rows
  habits.forEach(habit => {
    const row = document.createElement("tr");
    let total = 0;

    // Tên thói quen
    const habitCell = document.createElement("td");
    habitCell.textContent = habit;
    row.appendChild(habitCell);

    // Các ngày
    habitData[habit].forEach((done, dayIndex) => {
      const cell = document.createElement("td");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "form-check-input";
      checkbox.checked = done;

      checkbox.addEventListener("change", () => {
        habitData[habit][dayIndex] = checkbox.checked;
        localStorage.setItem("habitData", JSON.stringify(habitData));
        renderTable();
        renderCharts();
      });

      cell.appendChild(checkbox);
      row.appendChild(cell);
      if (done) total++;
    });

    // Tổng số ngày hoàn thành
    const totalCell = document.createElement("td");
    totalCell.innerHTML = `<span class="badge bg-success">${total}</span>`;
    row.appendChild(totalCell);

    // Thanh tiến độ
    const percent = Math.round((total / daysInMonth) * 100);
    const progressCell = document.createElement("td");
    progressCell.innerHTML = `
      <div class="progress" style="height: 20px;">
        <div class="progress-bar bg-info" role="progressbar" style="width: ${percent}%;">
          ${percent}%
        </div>
      </div>
    `;
    row.appendChild(progressCell);

    table.appendChild(row);
  });
}

// Vẽ biểu đồ
function renderCharts() {
  const pieCtx = document.getElementById("pieChart").getContext("2d");
  const barCtx = document.getElementById("barChart").getContext("2d");

  const completedCounts = habits.map(habit =>
    habitData[habit].filter(done => done).length
  );

  const totalTasks = habits.length * daysInMonth;
  const totalCompleted = completedCounts.reduce((a, b) => a + b, 0);
  const totalIncomplete = totalTasks - totalCompleted;

  // Xóa biểu đồ cũ nếu có
  if (window.pieChart) window.pieChart.destroy();
  if (window.barChart) window.barChart.destroy();

  // Biểu đồ tròn
  window.pieChart = new Chart(pieCtx, {
    type: "pie",
    data: {
      labels: ["Hoàn thành", "Chưa hoàn thành"],
      datasets: [{
        data: [totalCompleted, totalIncomplete],
        backgroundColor: ["#198754", "#dc3545"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Tỉ lệ hoàn thành"
        }
      }
    }
  });

  // Biểu đồ cột
  window.barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels: habits,
      datasets: [{
        label: "Số ngày hoàn thành",
        data: completedCounts,
        backgroundColor: "#0d6efd"
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Thống kê theo thói quen"
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: daysInMonth
        }
      }
    }
  });
}

// Khởi động
renderTable();
renderCharts();
