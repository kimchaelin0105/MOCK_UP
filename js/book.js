(function () {
  'use strict';

  // images 폴더에 넣은 파일명을 실제 순서대로 적으세요. 첫 사진은 표지입니다.
  var PAGE_IMAGES = [
    'mockup_cover.png',
    'keyring.png',
    'phone_case.png',
    'desk_pad.png',
    'billboard.png'
  ];
  // 같은 파일명으로 이미지를 교체해도 배포 후 새 파일을 다시 받도록 버전을 붙입니다.
  var ASSET_VERSION = '20261208-1';

  var book = $('.book');
  PAGE_IMAGES.forEach(function (file, index) {
    var page = $('<div class="page"></div>');
    page.append($('<img>').attr({ src: 'images/' + file + '?v=' + ASSET_VERSION, alt: 'Party Pop 목업 ' + (index + 1), draggable: 'false' }));
    book.append(page);
  });

  var pages = book.children('.page');
  var totalPages = PAGE_IMAGES.length;
  var totalSpreads = 1 + Math.ceil((totalPages - 1) / 2);
  var slider = document.getElementById('page_slider');
  var zoomView = document.getElementById('zoom_view');
  var zoomButton = document.getElementById('zoom');
  var zoomScroll = document.querySelector('.zoom_scroll');
  var zoomGallery = document.getElementById('zoom_gallery');
  var frame = document.getElementById('book_frame');
  var ratio = 2 * 1692 / 1196;
  var resizeTimer;

  function size() {
    var mobile = window.innerWidth <= 600;
    var maxWidth = Math.min(1300, window.innerWidth - (mobile ? 32 : 80), (window.innerHeight - (mobile ? 140 : 250)) * ratio);
    var width = Math.max(100, Math.floor(maxWidth / 2) * 2);
    return { width: width, height: Math.round(width / ratio) };
  }

  function update(page) {
    var spread = page === 1 ? 1 : Math.floor(page / 2) + 1;
    slider.value = spread;
    slider.setAttribute('aria-valuetext', spread + ' / ' + totalSpreads + ' 펼침면');
  }

  function resize() {
    var dimensions = size();
    frame.style.width = dimensions.width + 'px';
    frame.style.height = dimensions.height + 'px';
    book.turn('size', dimensions.width, dimensions.height);
  }

  slider.max = totalSpreads;
  var dimensions = size();
  book.turn({
    width: dimensions.width,
    height: dimensions.height,
    display: 'double',
    page: 1,
    autoCenter: true,
    duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 800,
    gradients: true,
    elevation: 50,
    when: { turned: function (event, page) { update(page); } }
  });
  resize();
  update(1);

  slider.addEventListener('input', function () {
    var spread = Number(this.value);
    book.turn('page', spread === 1 ? 1 : (spread - 1) * 2);
  });
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { book.turn('stop'); resize(); }, 100);
  });

  function closeZoom() {
    zoomView.hidden = true;
    document.body.style.overflow = '';
    zoomButton.inert = false;
    document.getElementById('book_section').inert = false;
    zoomButton.focus();
  }

  zoomButton.addEventListener('click', function () {
    zoomGallery.innerHTML = '';
    var currentPage = book.turn('page');
    var currentImage = $(pages[currentPage - 1]).find('img')[0];
    if (currentImage) {
      var figure = document.createElement('figure');
      figure.className = 'zoom_page';
      figure.appendChild(currentImage.cloneNode(true));
      zoomGallery.appendChild(figure);
    }
    zoomView.hidden = false;
    document.body.style.overflow = 'hidden';
    zoomButton.inert = true;
    document.getElementById('book_section').inert = true;
    zoomScroll.scrollTop = 0;
    document.getElementById('close_zoom').focus();
  });

  document.getElementById('close_zoom').addEventListener('click', closeZoom);
  document.addEventListener('keydown', function (event) {
    if (!zoomView.hidden) {
      if (event.key === 'Escape') closeZoom();
      return;
    }
    if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      book.turn(event.key === 'ArrowLeft' ? 'previous' : 'next');
    }
  });
}());
