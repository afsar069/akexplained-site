// One loaded destination at a time. Protected rows never use the public uploader.
window.akQuestionManager = async function ({ client, auth, uid }) {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const paper = params.get("paper");
  const choices = $("choices"),
    panel = $("bank"),
    dialog = $("editor");
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const status = (msg) => ($("dqStatus").textContent = msg);
  const fields = ["question", "options", "correct_option_id", "explanation"];
  let loading = false;
  const saved = new Map();
  let row,
    bank,
    file,
    page,
    busy = false;
  const changes = new Map();
  const current = (i) => changes.get(i) || bank.questions[i];
  const letters = ["A", "B", "C", "D"];
  const stringify = JSON.stringify;
  const same = (a, b) =>
    a === b ||
    (!!a &&
      !!b &&
      typeof a === "object" &&
      typeof b === "object" &&
      Array.isArray(a) === Array.isArray(b) &&
      Object.keys(a).length === Object.keys(b).length &&
      Object.keys(a).every((k) => Object.hasOwn(b, k) && same(a[k], b[k])));
  const content = (q) => ({
    question: q.question,
    options: q.options,
    correct_option_id: q.correct_option_id,
    explanation: q.explanation ?? "",
  });
  // The printed number may skip dropped questions. Keep array indices for writes only.
  const number = (i) => bank.questions[i].questionNumber ?? i + 1;
  const context = (q) => {
    const passage =
      q.passageId && bank.passages?.find((p) => p.id === q.passageId);
    return (
      (passage
        ? "<details><summary>Read passage</summary><p>" +
          esc(passage.title) +
          "</p><p style='white-space:pre-wrap'>" +
          esc(passage.text) +
          "</p></details>"
        : "") + (q.note ? "<p>" + esc(q.note) + "</p>" : "")
    );
  };
  function stage(map, i, q) {
    const old = bank.questions[i];
    if (!Object.hasOwn(old, "explanation") && q.explanation === "")
      delete q.explanation;
    if (same(old, q)) {
      map.delete(i);
      return;
    }
    const filled = (s) => typeof s === "string" && s.trim();
    if (
      !filled(q.question) ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      !q.options.every(filled) ||
      !Number.isInteger(q.correct_option_id) ||
      !letters[q.correct_option_id] ||
      (!filled(q.explanation) &&
        (old.explanation ||
          (q.explanation ?? "") !== "" ||
          q.explanation === null))
    )
      throw Error(
        "Check question " +
          number(i) +
          ", its four options, correct answer and explanation.",
      );
    if (new Set(q.options.map((o) => o.trim())).size !== 4)
      throw Error("Use four different options for question " + number(i) + ".");
    map.set(i, q);
  }
  function view(q) {
    return (
      "<p><strong>" +
      esc(q.question) +
      "</strong></p>" +
      q.options
        .map(
          (s, j) =>
            '<p class="' +
            (j === q.correct_option_id ? "right" : "") +
            '">' +
            letters[j] +
            ". " +
            esc(s) +
            (j === q.correct_option_id ? " ✓" : "") +
            "</p>",
        )
        .join("") +
      "<p>" +
      esc(q.explanation) +
      "</p>"
    );
  }
  function modal(title, html) {
    dialog.innerHTML =
      '<h2 id="editorTitle">' +
      esc(title) +
      "</h2>" +
      html +
      ' <button id="back">Cancel</button><p role="alert" id="error"></p>';
    $("back").onclick = () => dialog.close();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function edit(i, replace) {
    const q = current(i);
    const input = (key, val) =>
      "<label>" +
      key +
      "<textarea required>" +
      esc(val) +
      "</textarea></label>";
    modal(
      (replace ? "Replace" : "Edit") + " question " + number(i),
      "<p>" +
        (!paper && q.id !== bank.questions[i].id
          ? "New ID on save"
          : esc(q.id)) +
        " · " +
        esc(q.topicId || bank.level) +
        "</p>" +
        context(q) +
        (replace
          ? "<p>This retires the old ID. Use a question with the same topic, source and passage.</p>"
          : "") +
        '<form id="entry">' +
        input("Question", replace ? "" : q.question) +
        letters.map((l, j) => input(l, replace ? "" : q.options[j])).join("") +
        '<label>Correct answer <select required><option value="">Choose</option>' +
        letters
          .map(
            (l, j) =>
              '<option value="' +
              j +
              '" ' +
              (!replace && j === q.correct_option_id ? "selected" : "") +
              ">" +
              l +
              "</option>",
          )
          .join("") +
        "</select></label><label>Explanation<textarea>" +
        esc(replace ? "" : q.explanation) +
        "</textarea></label><button>Stage change</button></form>",
    );
    $("entry").onsubmit = (e) => {
      e.preventDefault();
      const [question, ...parts] = Array.from(
        dialog.querySelectorAll("textarea"),
        (el) => el.value,
      );
      const explanation = parts.pop();
      try {
        stage(changes, i, {
          ...q,
          id: replace ? "qm-" + crypto.randomUUID() : q.id,
          question,
          options: parts,
          correct_option_id: Number(dialog.querySelector("select").value),
          explanation,
        });
        dialog.close();
        render();
      } catch (err) {
        $("error").textContent = err.message;
      }
    };
  }
  function render() {
    $("review").disabled = !changes.size;
    $("review").textContent = "Review changes (" + changes.size + ")";
    const term = $("search").value.trim().toLowerCase();
    const exact = /^#(\d+)$/.exec(term);
    const indices = bank.questions
      .map((_, i) => i)
      .filter((i) =>
        exact
          ? String(number(i)) === exact[1]
          : [
              number(i),
              current(i).id,
              ...Object.values(content(current(i))),
              ...(changes.has(i)
                ? [
                    bank.questions[i].id,
                    ...Object.values(content(bank.questions[i])),
                  ]
                : []),
            ]
              .join(" ")
              .toLowerCase()
              .includes(term),
      );
    page = Math.min(page, Math.max(0, Math.ceil(indices.length / 10) - 1));
    $("results").innerHTML = indices
      .slice(page * 10, page * 10 + 10)
      .map((i) => {
        const q = current(i);
        return (
          "<article><small>#" +
          number(i) +
          " · " +
          (!paper && q.id !== bank.questions[i].id
            ? "New ID on save"
            : esc(q.id)) +
          (changes.has(i) ? " · Staged" : "") +
          "</small>" +
          context(q) +
          view(q) +
          '<div class="row"><button data-edit="' +
          i +
          '">Edit</button><button class="remove" data-replace="' +
          i +
          '">Replace</button>' +
          (changes.has(i)
            ? '<button data-undo="' + i + '">Undo</button>'
            : "") +
          "</div></article>"
        );
      })
      .join("");
    $("count").textContent = indices.length
      ? 1 +
        page * 10 +
        "–" +
        Math.min(page * 10 + 10, indices.length) +
        " of " +
        indices.length
      : "No matches";
    $("prev").disabled = !page;
    $("next").disabled = (page + 1) * 10 >= indices.length;
  }
  async function publish() {
    const session = await auth.session();
    if (!session?.access_token || session.user.id !== uid)
      throw Error("Please sign in again.");
    if (paper) {
      const rev = row.rev + 1;
      const body = {
        ...bank,
        rev,
        questions: bank.questions.map((_, i) => current(i)),
      };
      let query = client.from("mcq_papers").update({ body, rev });
      for (const key of [
        "set_id",
        "level",
        "rev",
        "status",
        "access",
        "updated_at",
      ])
        query = query.eq(key, row[key]);
      const res = await query.select("rev,updated_at").maybeSingle();
      if (res.error) throw Error(res.error.message);
      if (res.data?.rev !== rev)
        throw Error(
          "The paper changed or access expired. Reload before saving.",
        );
      Object.assign(row, res.data, { body });
      bank = body;
    } else {
      const cfg = window.AK_SUPABASE;
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(stringify(bank)),
      );
      const base = Array.from(new Uint8Array(hash), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
      const edits = Array.from(changes, ([index, q]) => ({
        index,
        id: bank.questions[index].id,
        replace: q.id !== bank.questions[index].id,
        ...content(q),
      }));
      const res = await fetch(cfg.url + "/functions/v1/publish-article", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + session.access_token,
          apikey: cfg.publishableKey,
          "Content-Type": "application/json",
        },
        body: stringify({
          action: "edit-public-bank",
          file: file + ".json",
          base,
          changes: edits,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok || !result.bank)
        throw Error(result.error || "Could not confirm publication.");
      bank = result.bank;
      saved.set(file, bank);
    }
    changes.clear();
    dialog.close();
    showBank();
    status(
      paper
        ? "Changes saved. Access and publication status are unchanged."
        : "Saved to GitHub. See the publication check below.",
    );
    if (!paper) {
      $("watch").hidden = false;
      window.akWatchQuestions("qm", "/assets/questions/" + file + ".json", [
        { name: file, text: stringify(bank) },
      ]);
    }
  }
  function review() {
    modal(
      "Review " + (paper ? row.access : "public") + " changes",
      "<p>" +
        esc(paper ? paper : file) +
        " · " +
        esc(bank.level) +
        " · revision " +
        bank.rev +
        " → " +
        (bank.rev + 1) +
        "</p>" +
        Array.from(
          changes,
          ([i, q]) =>
            "<h3>Question " +
            number(i) +
            (q.id !== bank.questions[i].id ? " · New ID" : "") +
            "</h3>" +
            context(q) +
            '<div class="before">Before' +
            view(bank.questions[i]) +
            '</div><div class="after">After' +
            view(q) +
            "</div>",
        ).join("") +
        '<label><input type="checkbox" id="confirm"> ' +
        (paper
          ? "Save to this " + esc(row.status) + " paper and keep its access."
          : "These questions can be public permanently on GitHub.") +
        '</label><button id="save" disabled>' +
        (paper ? "Save paper" : "Publish free paper") +
        "</button>",
    );
    $("confirm").onchange = () => ($("save").disabled = !$("confirm").checked);
    $("save").onclick = async () => {
      busy = true;
      $("back").disabled = $("confirm").disabled = $("save").disabled = true;
      try {
        await publish();
      } catch (err) {
        $("error").textContent = err.message;
        $("back").disabled = false;
      } finally {
        busy = false;
      }
    };
  }
  async function upload(e) {
    const source = e.target.files[0];
    if (!source) return;
    e.target.value = "";
    const loaded = bank;
    try {
      const data = JSON.parse(await source.text());
      if (loaded !== bank || loading || changes.size || dialog.open || busy)
        throw Error("Finish current edits before uploading.");
      if (!data || typeof data !== "object")
        throw Error("Choose a downloaded question file.");
      const { questions, ...meta } = data;
      const { questions: old, ...original } = bank;
      if (
        !same(meta, original) ||
        !Array.isArray(questions) ||
        questions.length !== old.length
      )
        throw Error(
          "Use the current download for this free paper. Keep the same revision, metadata and question count.",
        );
      const pending = new Map();
      questions.forEach((q, i) => {
        if (!q || typeof q !== "object")
          throw Error("Invalid entry for question " + number(i) + ".");
        const next = { ...old[i] };
        for (const key of fields) if (Object.hasOwn(q, key)) next[key] = q[key];
        if (!same(q, next))
          throw Error(
            "Keep IDs, order, tags and source details unchanged at question " +
              number(i) +
              ".",
          );
        stage(pending, i, next);
      });
      if (!pending.size) throw Error("No changes found.");
      pending.forEach((q, i) => changes.set(i, q));
      status("");
      render();
      review();
    } catch (err) {
      if (loaded === bank)
        status(
          err instanceof SyntaxError
            ? "Select a valid JSON file."
            : err.message,
        );
    }
  }
  function showBank() {
    page = 0;
    panel.innerHTML =
      "<article><h2>" +
      esc(paper || file) +
      "</h2><p>" +
      esc(paper ? row.access + " · " + row.status : "Public · GitHub") +
      " · " +
      esc(bank.level) +
      " · " +
      bank.questions.length +
      " questions · revision " +
      bank.rev +
      '</p><button id="download">Download saved JSON</button>' +
      (paper
        ? "<p>Keep this download private.</p>"
        : '<details><summary>Upload corrected JSON</summary><p>Edit the downloaded file. Change only question text, options, correct_option_id (0–3) and explanations. Keep IDs and order. Use Replace to retire a question and create a new ID.</p><input type="file" id="upload" aria-label="Corrected JSON" accept=".json"></details>') +
      '</article><div class="row"><input id="search" class="grow" type="search" aria-label="Find questions" placeholder="Search text, ID or #12"><button id="review">Review changes</button></div><p class="row"><button id="prev">Previous</button><span id="count"></span><button id="next">Next</button></p><div id="results"></div>';
    $("download").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([stringify(bank, null, 2)], { type: "application/json" }),
      );
      a.download =
        (paper ? "private-" + paper + "-" + bank.level : file) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
    if (!paper) $("upload").onchange = upload;
    $("review").onclick = review;
    $("search").oninput = () => {
      page = 0;
      render();
    };
    $("prev").onclick = () => {
      page--;
      render();
    };
    $("next").onclick = () => {
      page++;
      render();
    };
    $("results").onclick = (e) => {
      const d = e.target.dataset;
      if (d.edit) edit(+d.edit, false);
      if (d.replace) edit(+d.replace, true);
      if (d.undo) {
        changes.delete(+d.undo);
        render();
      }
    };
    render();
  }
  dialog.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  window.addEventListener("beforeunload", (e) => {
    if (changes.size) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  if (paper)
    client.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_OUT" || (s && s.user.id !== uid)) {
        changes.clear();
        dialog.close();
        $("adminBody").replaceChildren();
        location.reload();
      }
    });
  try {
    const series = params.get("series");
    choices.innerHTML =
      "<article><label>" +
      (paper ? "Protected paper level" : "Free paper") +
      ' <select id="pick"></select></label><button id="openBank">Open paper</button></article>';
    const pick = $("pick");
    $("openBank").disabled = true;
    if (paper) {
      const res = await client
        .from("mcq_papers")
        .select("set_id,level,access")
        .eq("set_id", paper);
      if (res.error) throw Error(res.error.message);
      for (const r of res.data)
        pick.add(
          new Option(r.set_id + " · " + r.level + " · " + r.access, r.level),
        );
    } else {
      for (const opt of Array.from(
        $("catalog").content.querySelectorAll("option"),
      ))
        if (!series || opt.dataset.series === series) pick.add(opt);
    }
    if (!pick.length) throw Error("No matching paper found.");
    $("openBank").disabled = false;
    const restoreSelection = () => {
      if (bank) pick.value = paper ? row.level : file;
    };
    $("openBank").onclick = async () => {
      if (
        changes.size &&
        !confirm("Discard staged changes and open this paper?")
      ) {
        restoreSelection();
        return;
      }
      loading = true;
      panel.inert = true;
      status("Loading paper…");
      pick.disabled = $("openBank").disabled = true;
      try {
        const target = pick.value;
        let next, nextRow;
        if (paper) {
          const res = await client
            .from("mcq_papers")
            .select("set_id,level,body,status,access,rev,updated_at")
            .eq("set_id", paper)
            .eq("level", target)
            .maybeSingle();
          if (res.error) throw Error(res.error.message);
          nextRow = res.data;
          next = nextRow?.body;
        } else {
          const res = await fetch("/assets/questions/" + target + ".json", {
            cache: "no-cache",
          });
          if (!res.ok) throw Error("Could not load this free paper.");
          next = await res.json();
          // The public build may still be behind our last confirmed GitHub write.
          if (saved.get(target)?.rev > next.rev) next = saved.get(target);
        }
        if (
          !next?.questions?.length ||
          !Array.isArray(next.questions) ||
          next.questions.some(
            (q) =>
              !q?.id || !Array.isArray(q.options) || q.options.length !== 4,
          )
        )
          throw Error("Could not read this paper. Please reload.");
        const keepWatch = !paper && file === target && bank?.rev === next.rev;
        if (!keepWatch) {
          $("watch").hidden = true;
          $("qmCheckBtn").onclick = null;
          $("qmCheckBtn").disabled = false;
        }
        changes.clear();
        bank = next;
        row = nextRow;
        file = paper ? undefined : target;
        showBank();
        status("");
        if (!keepWatch && saved.get(file) === bank) {
          $("watch").hidden = false;
          window.akWatchQuestions("qm", "/assets/questions/" + file + ".json", [
            { name: file, text: stringify(bank) },
          ]);
        }
      } catch (err) {
        restoreSelection();
        status(err.message);
      } finally {
        panel.inert = false;
        loading = pick.disabled = $("openBank").disabled = false;
      }
    };
    if (pick.length === 1) $("openBank").click();
  } catch (err) {
    status(err.message);
  }
};
