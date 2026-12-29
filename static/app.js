const form = document.querySelector("#risk-form");

if (form) {
  const resultPanel = document.querySelector("#assessment-result");
  const resultTitle = resultPanel.querySelector(".result-title");
  const resultCopy = resultPanel.querySelector(".result-copy");
  const submitButton = document.querySelector("#submit-button");
  const buttonLabel = submitButton.querySelector(".button-label");
  const historyKey = "hearthealth-assessments";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    buttonLabel.textContent = "Generating assessment…";
    resultPanel.hidden = true;

    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const response = await fetch(form.dataset.predictUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The assessment could not be completed.");
      }
      if (!["high", "low"].includes(data.risk)) {
        throw new Error("The prediction service returned an unexpected response.");
      }

      const positive = data.risk === "high";
      resultPanel.dataset.risk = data.risk;
      resultTitle.textContent = positive
        ? "The model returned a positive classification"
        : "The model returned a negative classification";
      resultCopy.textContent = positive
        ? "This is an educational model output, not a diagnosis. Please discuss your health and any concerns with a qualified healthcare professional."
        : "A negative model output does not rule out a health condition. Speak with a healthcare professional if you have symptoms or concerns.";

      if (!saveAssessment(historyKey, data.risk)) {
        resultCopy.textContent += " This result could not be added to browser-session history.";
      }
    } catch (error) {
      delete resultPanel.dataset.risk;
      resultTitle.textContent = "We couldn’t complete the assessment";
      resultCopy.textContent = error.message;
    } finally {
      resultPanel.hidden = false;
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      buttonLabel.textContent = "Generate Assessment";
      resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  function saveAssessment(key, risk) {
    try {
      const stored = sessionStorage.getItem(key);
      const history = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(history)) return false;
      history.push({ risk, completedAt: new Date().toISOString() });
      sessionStorage.setItem(key, JSON.stringify(history));
      return true;
    } catch (error) {
      return false;
    }
  }
}
