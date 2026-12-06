(function () {
  var nodes = document.querySelectorAll(".reveal");
  if (!nodes.length || !("IntersectionObserver" in window)) {
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  document.documentElement.classList.add("reveal-ready");
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" });
  Array.prototype.forEach.call(nodes, function (node) {
    observer.observe(node);
  });
})();

(function () {
  var form = document.getElementById("enquiry");
  if (!form) {
    return;
  }

  var status = document.getElementById("form-status");
  var summary = document.getElementById("form-errors");
  var honeypot = document.getElementById("leave-blank");

  var typeMap = {
    technical: "Technical Management",
    commercial: "Commercial Management",
    general: "General Business Enquiry"
  };

  function field(id) {
    return document.getElementById(id);
  }

  function text(id) {
    var el = field(id);
    return el ? el.value.trim() : "";
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validVessel(value) {
    if (!value) {
      return true;
    }
    var digits = value.replace(/\D/g, "");
    var hasLetter = /[A-Za-z]/.test(value);
    if (!hasLetter) {
      return digits.length === 7;
    }
    if (/imo/i.test(value)) {
      return digits.length === 7;
    }
    return value.length >= 2;
  }

  var rules = [
    {
      id: "full-name",
      message: "Enter your full name.",
      test: function (value) {
        return value.length >= 2;
      }
    },
    {
      id: "company-name",
      message: "Enter the company name.",
      test: function (value) {
        return value.length >= 2;
      }
    },
    {
      id: "email",
      message: function (value) {
        if (!value) {
          return "Enter an email address.";
        }
        return "Enter an email address in the form name@company.com.";
      },
      test: function (value) {
        return validEmail(value);
      }
    },
    {
      id: "enquiry-type",
      message: "Select an enquiry type.",
      test: function (value) {
        return (
          value === "Technical Management" ||
          value === "Commercial Management" ||
          value === "General Business Enquiry"
        );
      }
    },
    {
      id: "vessel",
      message: "Use a vessel name, or a 7-digit IMO number.",
      test: function (value) {
        return validVessel(value);
      }
    },
    {
      id: "message",
      message: function (value) {
        if (!value) {
          return "Enter the enquiry.";
        }
        return "Add a little more detail so the enquiry is clear.";
      },
      test: function (value) {
        return value.length >= 10;
      }
    }
  ];

  function messageFor(rule, value) {
    if (typeof rule.message === "function") {
      return rule.message(value);
    }
    return rule.message;
  }

  function clearField(input) {
    var error = document.getElementById(input.id + "-error");
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    if (input.getAttribute("aria-describedby") === input.id + "-error") {
      input.removeAttribute("aria-describedby");
    }
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }
  }

  function showFieldError(input, message) {
    var error = document.getElementById(input.id + "-error");
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", input.id + "-error");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  rules.forEach(function (rule) {
    var input = field(rule.id);
    if (!input) {
      return;
    }
    var eventName = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(eventName, function () {
      clearField(input);
    });
  });

  var privacy = field("privacy-ok");
  if (privacy) {
    privacy.addEventListener("change", function () {
      clearField(privacy);
    });
  }

  function showStatus(paragraphs) {
    if (!status) {
      return;
    }
    status.textContent = "";
    paragraphs.forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line;
      status.appendChild(p);
    });
    status.hidden = false;
    status.focus();
  }

  function showSummary(problems) {
    if (!summary) {
      return;
    }
    summary.textContent = "";
    var lead = document.createElement("p");
    lead.textContent = "The enquiry needs a few corrections.";
    summary.appendChild(lead);
    var list = document.createElement("ul");
    problems.forEach(function (problem) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#" + problem.id;
      link.textContent = problem.message;
      item.appendChild(link);
      list.appendChild(item);
    });
    summary.appendChild(list);
    summary.hidden = false;
  }

  function applyTypeFromQuery() {
    var params = new URLSearchParams(window.location.search);
    var key = (params.get("type") || "").toLowerCase();
    var select = field("enquiry-type");
    if (select && typeMap[key]) {
      select.value = typeMap[key];
    }
  }

  applyTypeFromQuery();

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (summary) {
      summary.hidden = true;
    }
    if (status) {
      status.hidden = true;
    }

    var problems = [];
    rules.forEach(function (rule) {
      var input = field(rule.id);
      if (!input) {
        return;
      }
      var value = input.value.trim();
      clearField(input);
      if (!rule.test(value)) {
        var message = messageFor(rule, value);
        showFieldError(input, message);
        problems.push({ id: rule.id, message: message });
      }
    });

    if (privacy) {
      clearField(privacy);
      if (!privacy.checked) {
        var privacyMessage = "Confirm that you have read the Privacy page.";
        showFieldError(privacy, privacyMessage);
        problems.push({ id: privacy.id, message: privacyMessage });
      }
    }

    if (problems.length) {
      showSummary(problems);
      var first = field(problems[0].id);
      if (first) {
        first.focus();
      }
      return;
    }

    var recipient = (form.getAttribute("data-recipient") || "").trim();
    var blocked = honeypot && honeypot.value.trim() !== "";

    if (recipient && !blocked) {
      var subject = "Thalatta Marine enquiry — " + text("enquiry-type");
      var body = [
        "Name: " + text("full-name"),
        "Company: " + text("company-name"),
        "Email: " + text("email"),
        "Enquiry type: " + text("enquiry-type"),
        "Vessel or IMO: " + (text("vessel") || "Not given"),
        "",
        text("message")
      ].join("\n");
      window.location.href =
        "mailto:" +
        recipient +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
      showStatus([
        "Your email program should open with this enquiry addressed to " +
          recipient +
          ".",
        "If it does not, copy the form and send it there yourself. This page does not store the message."
      ]);
      return;
    }

    showStatus(["This enquiry is complete, and it has not been sent."]);
  });
})();
