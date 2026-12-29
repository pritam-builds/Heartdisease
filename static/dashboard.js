const storageKey = "hearthealth-assessments";
const totalCount = document.querySelector("#total-count");
const positiveCount = document.querySelector("#positive-count");
const negativeCount = document.querySelector("#negative-count");
const historyCount = document.querySelector("#history-count");
const historyBody = document.querySelector("#history-body");
const historyEmpty = document.querySelector("#history-empty");
const chartEmpty = document.querySelector("#chart-empty");
const chartCanvas = document.querySelector("#prediction-chart");

let predictionChart;

function readAssessments() {
  try {
    const saved = sessionStorage.getItem(storageKey);
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) throw new Error("Session history is not a list.");
    return parsed.filter((item) =>
      item &&
      (item.risk === "high" || item.risk === "low") &&
      typeof item.completedAt === "string"
    );
  } catch (error) {
    return null;
  }
}

function themeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    text: styles.getPropertyValue("--text-soft").trim(),
    line: styles.getPropertyValue("--line").trim(),
    positive: styles.getPropertyValue("--positive").trim(),
    negative: styles.getPropertyValue("--negative").trim(),
  };
}

function renderChart(positive, negative) {
  if (!window.Chart) {
    chartEmpty.textContent = "The chart library could not be loaded. The session totals are still available above.";
    chartEmpty.hidden = false;
    return;
  }

  const colors = themeColors();
  if (predictionChart) {
    predictionChart.data.datasets[0].backgroundColor = [colors.positive, colors.negative];
    predictionChart.options.plugins.legend.labels.color = colors.text;
    predictionChart.options.plugins.tooltip.backgroundColor = document.documentElement.dataset.theme === "dark" ? "#0f1a28" : "#14263d";
    predictionChart.update();
    return;
  }

  predictionChart = new Chart(chartCanvas, {
    type: "doughnut",
    data: {
      labels: ["Positive", "Negative"],
      datasets: [{
        data: [positive, negative],
        backgroundColor: [colors.positive, colors.negative],
        borderColor: getComputedStyle(document.documentElement).getPropertyValue("--surface").trim(),
        borderWidth: 4,
        hoverOffset: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: "76%",
      plugins: {
        legend: { display: false, labels: { color: colors.text } },
        tooltip: {
          backgroundColor: document.documentElement.dataset.theme === "dark" ? "#0f1a28" : "#14263d",
          padding: 10,
          titleFont: { family: "DM Sans" },
          bodyFont: { family: "DM Sans" },
        },
      },
    },
  });
}

function renderDashboard() {
  const assessments = readAssessments();
  historyBody.replaceChildren();

  if (!assessments) {
    totalCount.textContent = "—";
    positiveCount.textContent = "—";
    negativeCount.textContent = "—";
    historyCount.textContent = "Unavailable";
    historyEmpty.textContent = "Browser-session history is unavailable.";
    historyEmpty.hidden = false;
    chartEmpty.textContent = "Browser-session history could not be read.";
    chartEmpty.hidden = false;
    return;
  }

  const positive = assessments.filter((item) => item.risk === "high").length;
  const negative = assessments.length - positive;
  totalCount.textContent = String(assessments.length);
  positiveCount.textContent = String(positive);
  negativeCount.textContent = String(negative);
  historyCount.textContent = `${assessments.length} ${assessments.length === 1 ? "record" : "records"}`;
  chartEmpty.hidden = assessments.length > 0;
  historyEmpty.hidden = assessments.length > 0;

  assessments.slice(-8).reverse().forEach((item) => {
    const row = document.createElement("tr");
    const dateCell = document.createElement("td");
    const resultCell = document.createElement("td");
    const badge = document.createElement("span");
    const date = new Date(item.completedAt);

    dateCell.textContent = Number.isNaN(date.getTime())
      ? "Date unavailable"
      : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
    badge.className = `result-badge ${item.risk === "high" ? "positive" : "negative"}`;
    badge.textContent = item.risk === "high" ? "Positive" : "Negative";
    resultCell.append(badge);
    row.append(dateCell, resultCell);
    historyBody.append(row);
  });

  renderChart(positive, negative);
}

renderDashboard();
document.addEventListener("hearthealth:themechange", renderDashboard);
