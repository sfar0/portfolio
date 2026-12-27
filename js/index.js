(function() {
  "use strict";

  const menuButton =
    document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menu?.toggleAttribute("data-open", open);
  });

  function capitalizeFirstLetter(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  var projectsContainer = document.getElementById("projects-container");
  if (projectsContainer) {
    projects.forEach(function(pro) {
      var link = document.createElement("a");
      var wrapper = document.createElement("article");
      wrapper.className = "card card-link";
      link.href = pro.link;
      link.target = "_blank";
      var divbodyCard = document.createElement("div")
      divbodyCard.className = "card-body";
      var projectImage = document.createElement('img');
      projectImage.src = ASSETS + pro.img;
      projectImage.alt = ASSETS + pro.alt;
      divbodyCard.innerHTML =
        '<h3>' + capitalizeFirstLetter(pro.name) + "</h3>" +
        '<p>' + pro.description + "</p>";
      link.appendChild(projectImage)
      link.appendChild(divbodyCard)
      wrapper.appendChild(link);
      projectsContainer.appendChild(wrapper);
    });
  }

  var notesContainer = document.getElementById("notes-container");
  if (notesContainer && typeof articles !== "undefined") {
    var pinned = articles.filter(function(n) { return n.pin; });
    pinned.forEach(function(note) {
      var wrapper = document.createElement("article");
      wrapper.className = "card card-link";
      var linkImage = document.createElement("img");
      linkImage.src = ASSETS + note.thumbnail
      linkImage.alt = note.thumbnailAlt
      var link = document.createElement("a");
      link.href = "articles.html?file=" + note.file;
      var divbodyCard = document.createElement('div');
      divbodyCard.className = "card-body";
      var dateStr = new Date(note.date).toLocaleDateString("en-GB", {
        year: "numeric", month: "short", day: "numeric"
      });
      divbodyCard.innerHTML =
        '<p class=meta>' + `<time datetime=${note.date.replace('/', '-')}>` + dateStr + '</time></p>'
        +
        '<h3 >' + note.title + "</h3>" +
        +
        '<p>' + note.description + "</p>";
      link.appendChild(linkImage);
      link.appendChild(divbodyCard)
      wrapper.appendChild(link);
      notesContainer.appendChild(wrapper);
    });
  }
})();
