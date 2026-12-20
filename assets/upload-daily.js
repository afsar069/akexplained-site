(() => {
  "use strict";
  const $ = (id) => document.getElementById("dq" + id);
  const { banks, destinations, topicIds, periodIds } = JSON.parse(
    $("Plan").textContent,
  );
  const esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const norm = (s) =>
    String(s ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  const option = (v, label) =>
    '<option value="' + esc(v) + '">' + esc(label) + "</option>";
  const button = (action, label, i = "", cls = "") =>
    '<button type="button" class="' +
    cls +
    '" data-action="' +
    action +
    '" data-index="' +
    i +
    '">' +
    label +
    "</button>";
  const label = (b) =>
    (b.bankId.startsWith("set-") ? b.subject + " / " : "") +
    b.period +
    " · " +
    b.level;
  const tabs = [
    "Dashboard",
    "Manage questions",
    "Upload questions",
    "New quiz set",
  ];
  let generation = 0,
    current,
    upload,
    busy = false;
  function status(text = "") {
    $("Status").textContent = text;
  }
  function showError(e) {
    status(e.message || "Please try again.");
    $("Status").scrollIntoView({ block: "center" });
  }
  function display(q) {
    return (
      "<strong>" +
      esc(q.question) +
      "</strong>" +
      q.options
        .map(
          (v, i) =>
            '<div class="' +
            (i === q.correct_option_id ? "right" : "") +
            '">' +
            (i === q.correct_option_id ? "✓ " : "") +
            esc(v) +
            "</div>",
        )
        .join("") +
      "<p>" +
      esc(q.explanation || "No explanation") +
      "</p>"
    );
  }
  function dashboard() {
    const term = norm($("Search").value);
    $("List").innerHTML =
      banks
        .map((b, i) =>
          norm(b.group + " " + label(b)).includes(term)
            ? '<article class="row"><div class="grow"><small>' +
              esc(b.group) +
              "</small><h3>" +
              esc(label(b)) +
              "</h3>" +
              b.count +
              " questions · " +
              b.missing +
              ' without explanations</div><a href="' +
              esc(b.hub) +
              '" target="_blank" rel="noopener">Open quiz</a>' +
              button("manage", "Manage", i) +
              button("append", "Add questions", i) +
              "</article>"
            : "",
        )
        .join("") || "No matching quizzes.";
  }
  async function load(b) {
    const r = await fetch("/assets/instant/" + b.file, { cache: "no-store" });
    if (!r.ok) throw Error("Could not load this quiz. Reload and try again.");
    const d = await r.json();
    if (
      d.bankId !== b.bankId ||
      d.level !== b.level ||
      d.rev !== b.rev ||
      d.questions.length !== b.count
    )
      throw Error("The published version changed. Refresh this page.");
    return d;
  }
  function render(tab, i = "") {
    generation++;
    current = upload = null;
    status();
    $("List").innerHTML = "";
    $("Tabs").innerHTML = tabs
      .map((name, j) =>
        button("tab", name, j).replace(
          "<button",
          '<button aria-pressed="' + (tab === j) + '"',
        ),
      )
      .join("");
    $("Stats").innerHTML = [
      [banks.length, "Quiz banks"],
      [banks.reduce((n, b) => n + b.count, 0), "Questions"],
      [banks.reduce((n, b) => n + b.missing, 0), "Without explanations"],
      [destinations.length, "Destinations"],
    ]
      .map(([n, t]) => '<div class="stat"><b>' + n + "</b>" + t + "</div>")
      .join("");
    const picker =
      '<label>Quiz bank <select id="dqPick">' +
      option("", "Select a quiz") +
      banks.map((b, j) => option(j, label(b))).join("") +
      "</select></label>";
    const search =
      '<input id="dqSearch" class="grow" type="search" placeholder="' +
      (tab
        ? "Find a question, ID or explanation"
        : "Find a quiz, subject or level") +
      '">';
    $("Controls").innerHTML =
      "<h2>" +
      tabs[tab] +
      "</h2>" +
      (tab < 2
        ? '<div class="row">' +
          (tab ? picker : "") +
          search +
          (tab ? button("download", "Download JSON") : "") +
          "</div>"
        : "<article><p>" +
          (tab === 2
            ? "Add new questions or correct questions by their existing IDs. Omitted questions stay in the quiz."
            : "Choose a destination and a title. Your file sets the number of questions.") +
          '</p><details><summary>JSON format</summary><p>Use a list or an object with questions. Optional destination, title and level help select a quiz. The first answer is 0. IDs are assigned automatically.</p><code>{"question":"…","options":["…","…","…","…"],"correct_option_id":0,"explanation":"…"}</code></details><label>JSON file <input type="file" accept=".json,application/json" id="dqFile"></label>' +
          (tab === 2
            ? picker +
              '<label>Upload mode <select id="dqMode">' +
              option("add", "Add questions") +
              option("update", "Update matching IDs") +
              "</select></label>"
            : '<label>Destination <select id="dqDest">' +
              option("", "Choose destination") +
              destinations
                .map((d) => option(d.id, d.group + " / " + d.name))
                .join("") +
              '</select></label><label>Difficulty <select id="dqLevel">' +
              option("", "Choose difficulty") +
              ["easy", "medium", "hard"].map((l) => option(l, l)).join("") +
              '</select></label><label>Set title <input id="dqTitle" maxlength="120"></label>') +
          button("review", "Review upload") +
          "</article>");
    if (tab === 0) {
      $("Search").oninput = dashboard;
      return dashboard();
    }
    if (tab !== 3) $("Pick").value = i;
    if (tab === 1) {
      $("Search").oninput = draw;
      $("Pick").onchange = () => openBank($("Pick").value);
      if (i !== "") openBank(i);
    } else $("File").onchange = readUpload;
  }
  async function openBank(i) {
    const g = ++generation;
    current = null;
    $("List").innerHTML = "";
    status();
    if (i === "") return;
    status("Loading questions…");
    try {
      const b = banks[i],
        d = await load(b);
      if (g !== generation) return;
      current = { b, d };
      status();
      draw();
    } catch (e) {
      if (g === generation) showError(e);
    }
  }
  function draw() {
    if (!current) return;
    let s = norm($("Search").value);
    $("List").innerHTML =
      current.d.questions
        .map((q, i) =>
          norm(
            [q.id, q.question, q.explanation, ...q.options].join(" "),
          ).includes(s)
            ? "<article><small>" +
              esc(q.id) +
              "</small><p>" +
              display(q) +
              '</p><div class="row">' +
              button("edit", "Edit", i) +
              button("replace", "Replace", i) +
              button("remove", "Remove", i, "remove") +
              "</div></article>"
            : "",
        )
        .join("") || "No matching questions.";
  }
  function edit(i, replace) {
    const q = current.d.questions[i],
      e = $("Editor");
    e.innerHTML =
      '<h2 id="dqHeading">' +
      (replace ? "Replace question" : "Edit question") +
      '</h2><label>Question<textarea id="dqStem">' +
      (replace ? "" : esc(q.question)) +
      "</textarea></label><p>Select the correct answer. For True / False, leave the last two options empty.</p>" +
      [0, 1, 2, 3]
        .map(
          (j) =>
            '<label><input type="radio" name="dqAnswer" value="' +
            j +
            '" ' +
            (!replace && q.correct_option_id === j ? "checked" : "") +
            '> <input class="answer" aria-label="Option ' +
            (j + 1) +
            '" value="' +
            (replace ? "" : esc(q.options[j])) +
            '"></label>',
        )
        .join("") +
      '<label>Explanation<textarea id="dqWhy">' +
      (replace ? "" : esc(q.explanation)) +
      "</textarea></label>" +
      button("save", "Review changes", i) +
      " " +
      button("cancel", "Cancel");
    e.querySelector('[data-action="save"]').onclick = () => {
      const answers = [...e.querySelectorAll(".answer")].map((x) => x.value);
      if (!answers[2].trim() && !answers[3].trim()) answers.length = 2;
      const next = {
        ...(replace ? {} : q),
        question: $("Stem").value,
        options: answers,
        correct_option_id: Number(e.querySelector(":checked")?.value),
        explanation: $("Why").value,
      };
      const qs = current.d.questions.slice();
      qs[i] = next;
      try {
        prepare(current.b, current.d, qs);
      } catch (err) {
        alert(err.message);
      }
    };
    e.showModal();
  }
  async function readUpload() {
    const input = $("File"),
      g = ++generation;
    upload = null;
    status();
    try {
      const file = input.files[0];
      if (!file) return;
      const r = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
      if (g !== generation) return;
      if (!Array.isArray(r?.questions || r))
        throw Error("Choose a JSON question list.");
      const dest = destinations.find((d) =>
        [d.id, d.alias, d.name]
          .map(norm)
          .includes(norm(r.destination || r.bankId || r.period)),
      );
      if ($("Pick")) {
        const hits = banks.filter(
          (b) =>
            (!r.level || b.level === norm(r.level)) &&
            (r.bankId
              ? b.bankId === r.bankId
              : dest?.id === b.destination ||
                norm(b.period) === norm(r.period)),
        );
        if (hits.length === 1) $("Pick").value = banks.indexOf(hits[0]);
        else if (r.bankId || r.destination || r.period) $("Pick").value = "";
      } else {
        $("Dest").value = dest?.id || "";
        $("Level").value = norm(r.level);
        $("Title").value = r.title || r.period || "";
      }
      upload = r;
      status("Check the destination before reviewing.");
    } catch (e) {
      if (g === generation) showError(e);
    }
  }
  async function review() {
    if (!upload) throw Error("Choose a JSON file first.");
    const items = upload.questions || upload;
    if (!items.length || items.some((q) => !q || typeof q !== "object"))
      throw Error("Choose a non-empty question list.");
    if ($("Pick")) {
      const b = banks[$("Pick").value];
      if (!b) throw Error("Select an existing quiz.");
      if (
        (upload.bankId && upload.bankId !== b.bankId) ||
        (upload.level && norm(upload.level) !== b.level) ||
        (upload.destination &&
          ![b.destination, b.subject, b.bankId]
            .map(norm)
            .includes(norm(upload.destination)))
      )
        throw Error("File and quiz details disagree. Check the destination.");
      const update = $("Mode").value === "update";
      if (
        upload.period &&
        !upload.bankId &&
        ![b.period, b.subject, b.destination, b.bankId]
          .map(norm)
          .includes(norm(upload.period))
      )
        throw Error("The period in this file does not match the chosen quiz.");
      const d = await load(b);
      let qs = d.questions.slice();
      if (update) {
        const changes = new Map(items.map((q) => [q.id, q]));
        if (
          changes.size !== items.length ||
          items.some((q) => !qs.some((old) => old.id === q.id))
        )
          throw Error("Every update needs a unique ID from this bank.");
        qs = qs.map((q) =>
          changes.has(q.id) ? { ...q, ...changes.get(q.id) } : q,
        );
      } else qs.push(...items.map(({ id, ...q }) => q));
      return prepare(b, d, qs);
    }
    const dest = destinations.find((d) => d.id === $("Dest").value),
      level = $("Level").value,
      period = $("Title").value.trim();
    if (
      !dest ||
      !level ||
      !period ||
      period.length > 120 ||
      /[<>]/.test(period)
    )
      throw Error("Choose a destination, difficulty and a plain text title.");
    const siblingBanks = banks.filter((b) => b.destination === dest.id);
    for (const bank of siblingBanks) {
      const sibling = await load(bank);
      const stems = new Set(sibling.questions.map((q) => norm(q.question)));
      if (
        items.filter((q) => stems.has(norm(q.question))).length >=
        items.length * 0.6
      )
        throw Error(
          "Most questions already appear in " +
            label(bank) +
            ". Check the destination.",
        );
    }
    const key = [dest.id, level, norm(period)].join("/");
    const hash = new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)),
    );
    const bankId =
      "set-" +
      Array.from(hash.slice(0, 10), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
    if (banks.some((b) => b.bankId === bankId))
      throw Error("This set exists. Use Upload questions.");
    const d = {
      bankId,
      period,
      level,
      destination: dest.id,
      rev: 0,
      questions: [],
    };
    return prepare(
      { ...d, subject: dest.name, file: bankId + "-" + level + ".json" },
      d,
      items.map(({ id, ...q }) => q),
    );
  }
  let pending;
  function validate(q, seen, i) {
    const bad = (reason) => {
      throw Error("Question " + (i + 1) + " — " + reason);
    };
    if (typeof q.question !== "string" || !q.question.trim())
      bad("enter question text.");
    if (seen.has(norm(q.question))) bad("duplicate question.");
    seen.add(norm(q.question));
    if (
      !Array.isArray(q.options) ||
      ![2, 4].includes(q.options.length) ||
      q.options.some((o) => typeof o !== "string" || !o.trim()) ||
      new Set(q.options.map(norm)).size !== q.options.length
    )
      bad("use two or four different options.");
    if (
      !Number.isInteger(q.correct_option_id) ||
      !q.options[q.correct_option_id]
    )
      bad("select the correct answer (first option is 0).");
    if (q.explanation != null && typeof q.explanation !== "string")
      bad("check explanation.");
    if (
      !topicIds.includes(q.topicId) ||
      (q.periodId && !periodIds.includes(q.periodId))
    )
      bad("unknown topic or period tag.");
  }
  function prepare(b, d, items) {
    if (!items.length) throw Error("Keep at least one question.");
    const seen = new Set(),
      old = new Map(d.questions.map((q) => [q.id, q])),
      changes = [];
    const prefix = d.questions.length
      ? d.questions[0].id.replace(/\d+$/, "")
      : d.bankId + "-" + d.level[0] + "-";
    let n =
      d.nextNumber ||
      1 +
        Math.max(
          0,
          ...d.questions.map((q) => Number(q.id.slice(prefix.length))),
        );
    const dest = destinations.find((x) => x.id === b.destination);
    const reasons =
      d.questions.length && d.questions.every((q) => q.explanation?.trim());
    const questions = items.map((item, i) => {
      const q = { ...item };
      if (!q.id) q.id = prefix + String(n++).padStart(2, "0");
      if (!q.topicId) q.topicId = dest.topic;
      validate(q, seen, i);
      const was = old.get(q.id);
      old.delete(q.id);
      if ((reasons || was?.explanation?.trim()) && !q.explanation?.trim())
        throw Error("Question " + (i + 1) + " needs an explanation.");
      if (JSON.stringify(q) !== JSON.stringify(was)) changes.push({ was, q });
      return q;
    });
    if (!changes.length && !old.size) throw Error("Nothing has changed.");
    const next = { ...d, rev: d.rev + 1, questions };
    const text = JSON.stringify(next);
    if (new Blob([JSON.stringify(next, null, 1)]).size >= 400 * 1024)
      throw Error("This bank exceeds 400 KB. Use smaller sets.");
    const dialog = $("Editor");
    pending = {
      action: "publish-daily",
      file: b.file,
      baseRev: d.rev,
      create: d.rev === 0,
      removed: [...old.keys()],
      text,
    };
    dialog.innerHTML =
      '<h2 id="dqHeading">Review before publishing</h2><p>' +
      esc(dest.group) +
      " / " +
      esc(label(b)) +
      "</p><p>" +
      questions.length +
      " total · " +
      changes.filter((c) => !c.was).length +
      " added · " +
      changes.filter((c) => c.was).length +
      " edited · " +
      old.size +
      " removed</p>" +
      [...old.values()]
        .map(
          (q) =>
            '<article class="before">Remove ' +
            esc(q.id) +
            "<p>" +
            display(q) +
            "</p></article>",
        )
        .join("") +
      changes
        .map(
          ({ was, q }) =>
            "<article><small>" +
            esc(q.id) +
            "</small>" +
            (was
              ? '<div class="before">Before<br>' + display(was) + "</div>"
              : "") +
            '<div class="after">After<br>' +
            display(q) +
            "</div></article>",
        )
        .join("") +
      '<label><input type="checkbox" id="dqConfirm"> I reviewed these changes, including any removals. All questions can be public on GitHub and the website.</label><p id="dqError" role="alert"></p>' +
      button("publish", "Publish quiz") +
      " " +
      button("cancel", "Cancel");
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  async function publish() {
    if (!$("Confirm").checked) throw Error("Confirm the changes first.");
    const cfg = window.AK_SUPABASE,
      s = await window.akAuth.session();
    if (!s?.access_token) throw Error("Please log in again.");
    const res = await fetch(cfg.url + "/functions/v1/publish-article", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + s.access_token,
        apikey: cfg.publishableKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(pending),
    });
    const result = await res.json();
    if (!res.ok || !result.ok)
      throw Error(
        result.error ||
          "Could not confirm publication. Check the live version.",
      );
    const { file } = pending,
      { bankId, rev, level } = JSON.parse(pending.text);
    $("Editor").close();
    render(0);
    const g = generation;
    status("Saved to GitHub. Checking for the new version…");
    $("Status").scrollIntoView({ block: "center" });
    let tries = 0;
    async function check() {
      if (g !== generation) return;
      try {
        const live = await load({
          file,
          bankId,
          rev,
          level,
          count: result.count,
        });
        if (g !== generation) return;
        if (live.rev === rev) {
          let bank = banks.find((item) => item.file === file);
          if (!bank) {
            const dest = destinations.find(
              (item) => item.id === live.destination,
            );
            bank = {
              file,
              bankId,
              level,
              period: live.period,
              destination: dest.id,
              group: dest.group,
              subject: dest.name,
              hub: "/quizzes/daily/" + bankId + "/",
            };
            banks.push(bank);
          }
          Object.assign(bank, {
            rev,
            count: live.questions.length,
            missing: live.questions.filter((q) => !q.explanation?.trim())
              .length,
          });
          render(0);
          $("Status").innerHTML =
            'Live. <a href="/quizzes/daily/' + esc(bankId) + '/">Open quiz</a>';
          return;
        }
      } catch {}
      if (g !== generation) return;
      if (++tries < 24) setTimeout(check, 10000);
      else status("Saved. Refresh this page to check the latest version.");
    }
    check();
  }
  function download() {
    if (!current) throw Error("Select a quiz first.");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(current.d, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = current.b.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  $("Editor").oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  $("Body").onclick = async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn || busy) return;
    const { action, index } = btn.dataset,
      i = Number(index);
    try {
      busy = true;
      switch (action) {
        case "tab":
          return render(i);
        case "manage":
          return render(1, i);
        case "append":
          return render(2, i);
        case "download":
          return download();
        case "edit":
        case "replace":
          return edit(i, action === "replace");
        case "remove":
          return prepare(
            current.b,
            current.d,
            current.d.questions.filter((_, j) => j !== i),
          );
        case "cancel":
          return $("Editor").close();
        case "review":
          $("Controls").inert = true;
          status("Checking…");
          await review();
          status();
          break;
        case "publish":
          btn.disabled = true;
          btn.textContent = "Publishing…";
          await publish();
          break;
      }
    } catch (err) {
      if ($("Editor").open) {
        if ($("Error")) $("Error").textContent = err.message;
        else alert(err.message);
      } else showError(err);
    } finally {
      busy = false;
      $("Controls").inert = false;
      if (action === "publish") {
        btn.disabled = false;
        btn.textContent = "Publish quiz";
      }
    }
  };
  async function start() {
    try {
      for (let n = 0; n < 100 && !window.akAuth; n++)
        await new Promise((resolve) => setTimeout(resolve, 30));
      const auth = window.akAuth;
      if (!auth?.configured || !(await auth.session())?.user) throw Error();
      const res = await auth.client
        .from("paper_admins")
        .select("user_id")
        .maybeSingle();
      if (res.error || !res.data) throw Error();
      $("Notice").hidden = true;
      $("Body").hidden = false;
      render(0);
    } catch {
      $("Notice").textContent = "You are not allowed to use this page.";
    }
  }
  start();
})();
