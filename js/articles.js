(function() {
  "use strict";
  async function copyText(button) {
    const codeBlock = button.parentElement.querySelector('code');
    const codeText = codeBlock.innerText;
    try {
      await navigator.clipboard.writeText(codeText);
      const originalText = button.innerText;
      button.innerText = 'Copied!';
      setTimeout(() => {
        button.innerText = originalText;
      }, 2000);
    } catch (err) {
      button.innerText = 'Error';
    }
  }

  //  Markdown fetching & rendering
  async function readMarkdown(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }
    return await response.text();
  }

  function slugify(text) {
    return text.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function check_and_parse_title(line) {
    var numhead = 0;
    for (var i = 0; line[i] === '#'; i++) {
      ++numhead;
    }
    if (line[numhead] !== ' ') {
      return { head_numb: 0, head_tit: line };
    }
    return { head_numb: numhead, head_tit: line.slice(numhead + 1) };
  }

  function parseInline(text) {
    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">');
    text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/\*(.+?)\*/g, "<em>$1</em>");
    //this problem with my treeseter nvim
    var codeRegex = new RegExp("`([^`]+)`", "g");
    text = text.replace(codeRegex, "<code>$1</code>");
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    text = text.replace(/\n/g, "<br>");
    return text;
  }

  function parseTable(lines) {
    var table = document.createElement("table");
    var thead = document.createElement("thead");
    var tbody = document.createElement("tbody");

    var headerCells = lines[0].split("|").filter(function(c) { return c.trim() !== ""; });
    var tr_h = document.createElement("tr");
    headerCells.forEach(function(cell) {
      var th = document.createElement("th");
      th.innerHTML = parseInline(cell.trim());
      tr_h.appendChild(th);
    });
    thead.appendChild(tr_h);

    var startRow = lines[1].match(/^[\s|:-]+$/) ? 2 : 1;

    for (var r = startRow; r < lines.length; r++) {
      var cells = lines[r].split("|").filter(function(c) { return c.trim() !== ""; });
      var tr = document.createElement("tr");
      cells.forEach(function(cell) {
        var td = document.createElement("td");
        td.innerHTML = parseInline(cell.trim());
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }

    table.appendChild(thead);
    table.appendChild(tbody);
    return table;
  }

  function processMd(markdownText, container) {
    var lines = markdownText.split("\n");
    var lastTitle;
    var outlineList = document.getElementById("outline");
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var fenceWithLang = new RegExp("^```");
      if (line.match(fenceWithLang)) {
        var codeLines = [];
        i++;
        while (i < lines.length && !lines[i].match(fenceWithLang)) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        var pre = document.createElement("pre");
        pre.style = "background-color: #24292e; color: #e1e4e8; overflow-x: auto; white-space: pre-wrap; word-wrap: break-word;";
        var code = document.createElement("code");
        code.textContent = codeLines.join("\n");
        pre.appendChild(code);
        var copybut = document.createElement("button");
        copybut.innerText = "Copy";
        copybut.className = "code-copy";
        copybut.type = "button";
        copybut.addEventListener('click', (e) => copyText(e.currentTarget));
        pre.appendChild(copybut);
        container.appendChild(pre);
        continue;
      }

      if (line.match(/^#{1,6}\s/)) {
        var titleObj = check_and_parse_title(line);
        var level = titleObj.head_numb;
        var h = document.createElement("h" + level);
        h.innerHTML = parseInline(titleObj.head_tit);
        var id = slugify(titleObj.head_tit);
        h.id = id;

        if (level === 1 || level === 2) {
          var liEle = document.createElement("li");
          var a = document.createElement("a");
          a.id = "li_" + id;
          a.href = "#" + id;
          a.textContent = h.textContent;
          liEle.appendChild(a);

          if (level === 1) {
            outlineList.appendChild(liEle);
            lastTitle = liEle;
          } else if (lastTitle) {
            var subList = lastTitle.querySelector("ul");
            if (!subList) {
              subList = document.createElement("ul");
              lastTitle.appendChild(subList);
            }
            subList.appendChild(liEle);
          } else {
            outlineList.appendChild(liEle);
          }
        }

        container.appendChild(h);
        i++;
        continue;
      }

      if (line.match(/^---+$/) || line.match(/^\*\*\*+$/) || line.match(/^___+$/)) {
        i++;
        continue;
      }

      if (line.match(/^>\s/)) {
        var quoteLines = [];
        while (i < lines.length && lines[i].match(/^>\s?/)) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i++;
        }
        var bq = document.createElement("blockquote");
        bq.innerHTML = parseInline(quoteLines.join("\n"));
        container.appendChild(bq);
        continue;
      }

      if (line.match(/^\|.*\|$/)) {
        var tableLines = [];
        while (i < lines.length && lines[i].match(/^\|.*\|$/)) {
          tableLines.push(lines[i]);
          i++;
        }
        container.appendChild(parseTable(tableLines));
        continue;
      }

      if (line.match(/^[-*+]\s/)) {
        var ul = document.createElement("ul");
        while (i < lines.length && lines[i].match(/^[-*+]\s/)) {
          var li = document.createElement("li");
          li.innerHTML = parseInline(lines[i].replace(/^[-*+]\s/, ""));
          ul.appendChild(li);
          i++;
        }
        container.appendChild(ul);
        continue;
      }

      if (line.match(/^\d+\.\s/)) {
        var ol = document.createElement("ol");
        while (i < lines.length && lines[i].match(/^\d+\.\s/)) {
          var li2 = document.createElement("li");
          li2.innerHTML = parseInline(lines[i].replace(/^\d+\.\s/, ""));
          ol.appendChild(li2);
          i++;
        }
        container.appendChild(ol);
        continue;
      }

      if (line.trim() === "") {
        i++;
        continue;
      }

      var paraLines = [];
      while (i < lines.length &&
        lines[i].trim() !== "" &&
        !lines[i].match(/^#{1,6}\s/) &&
        !lines[i].match(fenceWithLang) &&
        !lines[i].match(/^[-*+]\s/) &&
        !lines[i].match(/^\d+\.\s/) &&
        !lines[i].match(/^>\s/) &&
        !lines[i].match(/^\|.*\|$/) &&
        !lines[i].match(/^---+$/)) {
        paraLines.push(lines[i]);
        i++;
      }
      if (paraLines.length > 0) {
        var p = document.createElement("p");
        p.innerHTML = parseInline(paraLines.join("\n"));
        container.appendChild(p);
      }
    }
  }

  var params = new URLSearchParams(window.location.search);
  var mdFile = params.get("file");
  const currentArticle = articles.filter(f => f.file === mdFile).at(0);

  function renderArticleHeader(container) {
    if (!currentArticle) {
      container.innerHTML = "";
      return;
    }

    var dateStr = new Date(currentArticle.date).toLocaleDateString("en-GB", {
      year: "numeric", month: "short", day: "numeric"
    });
    container.innerHTML = '<p class="eyebrow">Article</p> <h1>'
      + currentArticle.title +
      '</h1><p class="meta"> <time datetime='
      + currentArticle.date.replace('/', '-') + '>' +
      dateStr + '</time>';
  }

  function renderArticle(container) {
    container.innerHTML = "";
    var loading = document.createElement("div");
    loading.className = "article-body";
    loading.innerHTML = '<h2>Loading…</h2>';
    readMarkdown(mdFile).then(function(text) {
      processMd(text, container);
    }).catch(function(err) {
      loading.innerHTML = '<h2>Failed to load article: ' + err + "</h2>";
      container.appendChild(loading);
    });
  }

  function setupResponsiveToc() {
    var tocDetails = document.querySelector("[data-responsive-toc]");
    if (!tocDetails) return;
    var mq = window.matchMedia("(max-width: 940px)");
    var sync = function() {
      tocDetails.open = !mq.matches;
    };
    sync();
    if (mq.addEventListener) {
      mq.addEventListener("change", sync);
    } else if (mq.addListener) {
      mq.addListener(sync);
    }
  }

  var articleContent = document.getElementById("article-content");
  var articleHeader = document.getElementById("article-header");
  if (mdFile) {
    setupResponsiveToc();
    renderArticleHeader(articleHeader);
    var articleThumbnail = document.getElementById('article-thumbnail');
    articleThumbnail.className = "article-image";
    articleThumbnail.src = ASSETS + currentArticle.thumbnail;
    renderArticle(articleContent);
  }
})();
