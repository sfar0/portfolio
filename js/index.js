(function() {
  "use strict";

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

  var articlesContainer = document.getElementById("articles-container");
  if (articlesContainer && typeof articles !== "undefined") {
    var pinned = articles.filter(function(a) { return a.pin; });
    pinned.forEach(function(article) {
      var wrapper = document.createElement("article");
      wrapper.className = "card card-link";
      var linkImage = document.createElement("img");
      linkImage.src = ASSETS + article.thumbnail
      linkImage.alt = article.thumbnailAlt
      var link = document.createElement("a");
      link.href = "articles.html?file=" + article.file;
      var divbodyCard = document.createElement('div');
      divbodyCard.className = "card-body";
      var dateStr = new Date(article.date).toLocaleDateString("en-GB", {
        year: "numeric", month: "short", day: "numeric"
      });
      divbodyCard.innerHTML =
        '<p class=meta>' + `<time datetime=${article.date.replace('/', '-')}>` + dateStr + '</time></p>'
        +
        '<h3 >' + article.title + "</h3>" +
        +
        '<p>' + article.description + "</p>";
      link.appendChild(linkImage);
      link.appendChild(divbodyCard)
      wrapper.appendChild(link);
      articlesContainer.appendChild(wrapper);
    });
  }
})();
