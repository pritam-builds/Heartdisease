const feedbackForm = document.querySelector("#feedback-form");

if (feedbackForm) {
  const status = document.querySelector("#contact-status");
  const fields = [
    { name: "name", error: "name-error", message: "Please enter your name." },
    { name: "email", error: "email-error", message: "Please enter a valid email address." },
    { name: "message", error: "message-error", message: "Please enter at least 10 characters." },
  ];

  feedbackForm.addEventListener("input", (event) => {
    const field = event.target;
    if (!field.name) return;
    const error = document.querySelector(`#${field.name}-error`);
    if (error) error.textContent = "";
    field.removeAttribute("aria-invalid");
    status.textContent = "";
  });

  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    fields.forEach(({ name, error: errorId, message }) => {
      const field = feedbackForm.elements.namedItem(name);
      const error = document.querySelector(`#${errorId}`);
      const fieldValid = field.checkValidity();
      error.textContent = fieldValid ? "" : message;
      field.setAttribute("aria-invalid", String(!fieldValid));
      valid = valid && fieldValid;
    });

    if (valid) {
      status.textContent = "Valid. Nothing was sent.";
    } else {
      status.textContent = "Please review the highlighted fields.";
      feedbackForm.querySelector('[aria-invalid="true"]').focus();
    }
  });
}
