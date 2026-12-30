const products = [
  { id: 1, name: 'یخچال فریزر درب فرانسوی نُوا', category: 'Kitchen', type: 'یخچال و فریزر', price: 189900000, old: 219900000, rating: 4.9, reviews: 128, badge: 'پرفروش', image: '/resources/refrigerator.svg', desc: 'فضای نگهداری هوشمند، کنترل دمای چندگانه و طراحی مینیمال برای آشپزخانه‌ای مدرن.' },
  { id: 2, name: 'ماشین لباسشویی پیورواش ۹ کیلویی', category: 'Laundry', type: 'ماشین لباسشویی', price: 84900000, old: 99900000, rating: 4.8, reviews: 86, badge: '۱۵٪ تخفیف', image: '/resources/washing-machine.svg', desc: 'مراقبت ملایم از پارچه‌ها همراه با شست‌وشوی قدرتمند و برنامه‌های هوشمند.' },
  { id: 3, name: 'جارو شارژی ایر‌فلو پرو', category: 'Floorcare', type: 'جاروبرقی و نظافت', price: 52900000, old: 59900000, rating: 4.9, reviews: 214, badge: 'امتیاز برتر', image: '/resources/vacuum.svg', desc: 'سبک، قدرتمند و دقیق؛ مکش هوشمند برای نظافتی آسان در هر روز.' },
  { id: 4, name: 'کولر گازی بریز اسمارت ۱۲ هزار', category: 'Climate', type: 'تهویه مطبوع', price: 109900000, old: 124900000, rating: 4.7, reviews: 63, badge: 'جدید', image: '/resources/air-conditioner.svg', desc: 'آرامش کم‌صدا با کنترل هوشمند و مصرف انرژی بهینه.' },
  { id: 5, name: 'اسپرسوساز استودیو', category: 'Kitchen', type: 'قهوه‌ساز و اسپرسوساز', price: 67900000, old: 74900000, rating: 4.9, reviews: 172, badge: 'انتخاب ویژه', image: '/resources/espresso-machine.svg', desc: 'قهوه‌ای باکیفیت در خانه؛ با کنترل ساده و عصاره‌گیری دقیق.' },
  { id: 6, name: 'ماشین ظرفشویی کلین‌لاین', category: 'Kitchen', type: 'ماشین ظرفشویی', price: 79900000, old: 89900000, rating: 4.8, reviews: 95, badge: '۱۱٪ تخفیف', image: '/resources/dishwasher.svg', desc: 'همراهی بی‌صدا برای آشپزخانه با چرخه‌های هوشمند و مصرف بهینه آب.' },
  { id: 7, name: 'تلویزیون هوشمند ویژن OLED ۶۵ اینچ', category: 'Smart home', type: 'تلویزیون', price: 159900000, old: 179900000, rating: 4.8, reviews: 118, badge: 'محدود', image: '/resources/television.svg', desc: 'رنگ‌های زنده، کنتراست سینمایی و تجربه‌ای هوشمند برای تماشای فیلم.' },
  { id: 8, name: 'فر برقی بخارپز پرسیژن', category: 'Kitchen', type: 'فر و مایکروویو', price: 119900000, old: 139900000, rating: 4.7, reviews: 54, badge: 'جدید', image: '/resources/steam-oven.svg', desc: 'فناوری پخت چندمنظوره برای آماده‌کردن غذاهای خوش‌طعم و سالم.' },
];

let activeFilter = 'All';
let cart = [];
let wishlist = [];
let toastTimer;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(value) + ' تومان';

function readStored(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value == null ? fallback : value;
  } catch (_) {
    return fallback;
  }
}
let notifications = readStored('nova-notifications', []);
let productReviews = readStored('nova-product-reviews', {});
let rippleEnabled = localStorage.getItem('nova-ripple') !== 'off';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function applyRippleState(enabled) {
  rippleEnabled = Boolean(enabled);
  document.documentElement.dataset.ripple = rippleEnabled ? 'on' : 'off';
  $('#rippleToggle').setAttribute('aria-pressed', String(rippleEnabled));
  $('#rippleLabel').textContent = rippleEnabled ? 'ریپل روشن' : 'ریپل خاموش';
  localStorage.setItem('nova-ripple', rippleEnabled ? 'on' : 'off');
}
applyRippleState(rippleEnabled);
$('#rippleToggle').addEventListener('click', () => {
  applyRippleState(!rippleEnabled);
  showToast(rippleEnabled ? 'افکت ریپل روشن شد.' : 'افکت ریپل خاموش شد.');
});

document.addEventListener('click', event => {
  if (!rippleEnabled) return;
  const target = event.target.closest('button, a, .product-card');
  if (!target || target.disabled || target.id === 'rippleToggle') return;
  target.classList.remove('ripple-flash');
  void target.offsetWidth;
  target.classList.add('ripple-flash');
  window.setTimeout(() => target.classList.remove('ripple-flash'), 650);
});

function renderNotifications() {
  const unread = notifications.filter(item => !item.read).length;
  $('#notificationCount').textContent = new Intl.NumberFormat('fa-IR').format(unread);
  $('#notificationItems').innerHTML = notifications.length ? notifications.map(item =>
    '<button class="notification-item ' + (item.read ? 'is-read' : 'is-unread') + '" type="button" data-notification-id="' + item.id + '">' +
    '<span class="notification-dot"></span><span class="notification-copy"><b>' + escapeHtml(item.title) + '</b><small>' +
    escapeHtml(item.body) + '</small><time>' + new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(item.time)) +
    '</time></span></button>'
  ).join('') : '<div class="notification-empty">هنوز اعلانی نداری. فعالیت‌های فروشگاه اینجا نمایش داده می‌شوند.</div>';
  localStorage.setItem('nova-notifications', JSON.stringify(notifications));
}
function pushNotification(title, body, sendToBrowser = true) {
  notifications.unshift({ id: Date.now() + Math.floor(Math.random() * 1000), title, body, time: Date.now(), read: false });
  notifications = notifications.slice(0, 25);
  renderNotifications();
  if (sendToBrowser && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body, icon: '/resources/refrigerator.svg' }); } catch (_) {}
  }
}
function openNotifications() {
  $('#notificationPanel').classList.add('open');
  $('#overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
  renderNotifications();
}
function closeNotifications() {
  $('#notificationPanel').classList.remove('open');
  if (!$('#cartDrawer').classList.contains('open') && !$('#quickModal').classList.contains('open')) {
    $('#overlay').classList.remove('show');
    document.body.style.overflow = '';
  }
}
$('#notificationHeader').addEventListener('click', () => {
  if ($('#notificationPanel').classList.contains('open')) closeNotifications();
  else openNotifications();
});
$('#closeNotifications').addEventListener('click', closeNotifications);
$('#markAllNotifications').addEventListener('click', () => {
  notifications = notifications.map(item => ({ ...item, read: true }));
  renderNotifications();
  showToast('همه اعلان‌ها خوانده شدند.');
});
$('#notificationItems').addEventListener('click', event => {
  const item = event.target.closest('[data-notification-id]');
  if (!item) return;
  const id = Number(item.dataset.notificationId);
  notifications = notifications.map(entry => entry.id === id ? { ...entry, read: true } : entry);
  renderNotifications();
});
$('#enableBrowserNotifications').addEventListener('click', async () => {
  if (!('Notification' in window)) {
    showToast('مرورگر شما از اعلان سیستمی پشتیبانی نمی‌کند.');
    return;
  }
  if (Notification.permission === 'granted') {
    showToast('اعلان‌های مرورگر از قبل فعال هستند.');
    return;
  }
  if (Notification.permission === 'denied') {
    showToast('اجازه اعلان در تنظیمات مرورگر مسدود شده است.');
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      pushNotification('اعلان مرورگر فعال شد', 'از این پس پیام‌های مهم نُوا می‌توانند روی دستگاه نمایش داده شوند.', false);
      showToast('اعلان مرورگر با موفقیت فعال شد.');
    } else {
      showToast('اجازه اعلان داده نشد؛ اعلان‌های داخل سایت همچنان فعال‌اند.');
    }
  } catch (_) {
    showToast('امکان فعال‌سازی اعلان مرورگر وجود نداشت.');
  }
});
renderNotifications();
if (!notifications.length) {
  pushNotification('به نُوا خوش آمدی', 'برای دیدن پیام‌های فروشگاه، روی زنگ اعلان‌ها بزن.', false);
}


function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#themeToggle').setAttribute('aria-pressed', String(dark));
  $('#themeToggle').setAttribute('aria-label', dark ? 'فعال‌کردن حالت روشن' : 'فعال‌کردن حالت تاریک');
  $('#themeIcon').textContent = dark ? '☀' : '☾';
  $('#themeLabel').textContent = dark ? 'حالت روشن' : 'حالت تاریک';
  localStorage.setItem('nova-theme', dark ? 'dark' : 'light');
}
const savedTheme = localStorage.getItem('nova-theme');
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
$('#themeToggle').addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

function renderProducts() {
  const searchValue = $('#searchInput').value.trim().toLocaleLowerCase('fa-IR');
  let list = products.filter(product => {
    const matchesFilter = activeFilter === 'All' || product.category === activeFilter || product.type === activeFilter;
    const matchesSearch = !searchValue || product.name.toLocaleLowerCase('fa-IR').includes(searchValue) || product.type.toLocaleLowerCase('fa-IR').includes(searchValue);
    return matchesFilter && matchesSearch;
  });
  const sort = $('#sortSelect').value;
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);

  $('#productGrid').innerHTML = list.map(product => {
    return '<article class="product-card">' +
      '<div class="product-image"><img src="' + product.image + '" alt="' + product.name + '" loading="lazy" />' +
      '<span class="product-badge">' + product.badge + '</span>' +
      '<button class="wish-btn ' + (wishlist.includes(product.id) ? 'liked' : '') + '" data-wish="' + product.id + '" aria-label="افزودن به علاقه‌مندی‌ها">' + (wishlist.includes(product.id) ? '♥' : '♡') + '</button>' +
      '<button class="quick-btn" data-quick="' + product.id + '" type="button">مشاهده سریع &nbsp; ↗</button></div>' +
      '<div class="product-info"><span class="product-category">' + product.type + '</span><h3>' + product.name + '</h3>' +
      '<div class="rating">★★★★★ <span>' + product.rating + ' (' + product.reviews + ' نظر)</span></div>' +
      '<div class="product-bottom"><div><span class="price">' + money(product.price) + '</span><span class="old-price">' + money(product.old) + '</span></div>' +
      '<button class="add-btn" data-add="' + product.id + '" aria-label="افزودن به سبد خرید" type="button">+</button></div></div></article>';
  }).join('') || '<p class="no-results">محصولی با این مشخصات پیدا نشد. عبارت دیگری را جست‌وجو کن.</p>';
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function addToCart(id) {
  const item = cart.find(entry => entry.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });
  updateCart();
  showToast('محصول به سبد خرید اضافه شد.');
  pushNotification('افزودن به سبد خرید', products.find(entry => entry.id === id).name + ' به سبد خرید اضافه شد.');
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  $('#cartCount').textContent = new Intl.NumberFormat('fa-IR').format(count);
  $('#drawerCount').textContent = '(' + new Intl.NumberFormat('fa-IR').format(count) + ')';

  $('#cartItems').innerHTML = cart.length ? cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return '<div class="cart-row"><img src="' + product.image + '" alt="" /><div><h4>' + product.name + '</h4><small>' + money(product.price) + '</small>' +
      '<div class="qty"><button data-qty="' + product.id + '" data-change="-1" type="button" aria-label="کاهش تعداد">−</button><span>' +
      new Intl.NumberFormat('fa-IR').format(item.qty) + '</span><button data-qty="' + product.id + '" data-change="1" type="button" aria-label="افزایش تعداد">+</button></div></div>' +
      '<div><strong>' + money(product.price * item.qty) + '</strong><button class="remove-item" data-remove="' + product.id + '" type="button" aria-label="حذف محصول">×</button></div></div>';
  }).join('') : '<div class="empty-state"><span>♧</span><h4>سبد خریدت منتظر انتخاب توست.</h4><p>محصولی انتخاب کن تا خانه‌ات زیباتر شود.</p><a href="#shop" id="continueShopping">مشاهده محصولات ↗</a></div>';

  const total = cart.reduce((sum, item) => sum + products.find(entry => entry.id === item.id).price * item.qty, 0);
  $('#cartSubtotal').textContent = money(total);
  $('#cartSummary').style.display = cart.length ? 'block' : 'none';
}

function openCart() {
  $('#overlay').classList.add('show');
  $('#cartDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  $('#overlay').classList.remove('show');
  $('#cartDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

const productSpecs = {
  1: [['نوع محصول', 'یخچال فریزر درب فرانسوی'], ['طراحی', 'چنددرب، ظاهر نقره‌ای'], ['کنترل دما', 'چندگانه و هوشمند'], ['فضای داخلی', 'قابل تنظیم'], ['اطلاعات انرژی', 'نیازمند تأیید فروشنده']],
  2: [['نوع محصول', 'ماشین لباسشویی درب از جلو'], ['ظرفیت اسمی', '۹ کیلوگرم (مطابق عنوان نمونه)'], ['برنامه‌ها', 'چرخه‌های شست‌وشوی هوشمند'], ['مراقبت پارچه', 'شست‌وشوی ملایم'], ['اطلاعات انرژی', 'نیازمند تأیید فروشنده']],
  3: [['نوع محصول', 'جارو شارژی'], ['ساختار', 'بی‌سیم و سبک'], ['قدرت مکش', 'قابل تنظیم'], ['کاربری', 'نظافت روزمره خانه'], ['باتری و زمان کار', 'نیازمند تأیید فروشنده']],
  4: [['نوع محصول', 'کولر گازی'], ['ظرفیت اسمی', '۱۲ هزار BTU (مطابق عنوان نمونه)'], ['کنترل', 'هوشمند'], ['کاربری', 'تهویه مطبوع'], ['رده انرژی', 'نیازمند تأیید فروشنده']],
  5: [['نوع محصول', 'اسپرسوساز خانگی'], ['کاربری', 'تهیه اسپرسو'], ['کنترل', 'تنظیم عصاره‌گیری'], ['طراحی', 'بدنه فلزی با پنل کنترلی'], ['توان و فشار پمپ', 'نیازمند تأیید فروشنده']],
  6: [['نوع محصول', 'ماشین ظرفشویی'], ['چرخه‌ها', 'برنامه‌های شست‌وشوی هوشمند'], ['مصرف آب', 'بهینه‌سازی‌شده در نسخه نمایشی'], ['سطح صدا', 'نیازمند تأیید فروشنده'], ['ظرفیت', 'نیازمند تأیید فروشنده']],
  7: [['نوع محصول', 'تلویزیون هوشمند OLED'], ['اندازه نمایشگر', '۶۵ اینچ (مطابق عنوان نمونه)'], ['فناوری تصویر', 'OLED'], ['قابلیت‌ها', 'امکانات هوشمند'], ['درگاه‌ها و نرخ نوسازی', 'نیازمند تأیید فروشنده']],
  8: [['نوع محصول', 'فر برقی بخارپز'], ['کاربری', 'پخت چندمنظوره با بخار'], ['کنترل', 'تنظیم برنامه پخت'], ['طراحی', 'توکار و شیشه‌ای'], ['گنجایش و توان', 'نیازمند تأیید فروشنده']]
};
function reviewsForProduct(id) {
  return Array.isArray(productReviews[String(id)]) ? productReviews[String(id)] : [];
}
function reviewMarkup(id) {
  const entries = reviewsForProduct(id).slice().reverse();
  return entries.length ? entries.map(item =>
    '<article class="customer-review"><div><b>' + escapeHtml(item.name) + '</b><span>' + '★'.repeat(item.rating) + '</span></div><p>' +
    escapeHtml(item.text) + '</p><small>' + escapeHtml(item.date) + ' · ثبت‌شده در همین مرورگر</small></article>'
  ).join('') : '<div class="no-product-reviews">هنوز نظری برای این کالا ثبت نشده است. اولین نظر را بنویس.</div>';
}
function quickView(id, updateUrl = true) {
  const product = products.find(entry => entry.id === id);
  if (!product) return;
  const specs = productSpecs[id] || [];
  const specRows = specs.map(row => '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>').join('');
  $('#modalContent').innerHTML =
    '<div class="product-detail">' +
      '<div class="detail-main">' +
        '<div class="detail-image"><img src="' + product.image + '" alt="' + escapeHtml(product.name) + '" /><span class="product-badge">' + escapeHtml(product.badge) + '</span></div>' +
        '<div class="detail-copy"><span class="product-category">' + escapeHtml(product.type) + '</span><h2>' + escapeHtml(product.name) + '</h2>' +
          '<div class="rating">★★★★★ <span>' + product.rating + ' · امتیاز نمونه</span></div><p>' + escapeHtml(product.desc) + '</p>' +
          '<div class="detail-price"><strong>' + money(product.price) + '</strong><del>' + money(product.old) + '</del></div>' +
          '<div class="detail-actions"><button class="btn btn-dark" data-modal-add="' + product.id + '" type="button">افزودن به سبد خرید <span>↗</span></button>' +
          '<button class="btn btn-outline" data-detail-wish="' + product.id + '" type="button">♡ افزودن به علاقه‌مندی‌ها</button></div>' +
          '<div class="detail-notice">قیمت، امتیاز و مشخصات این صفحه نمونه هستند و باید پیش از فروش واقعی توسط فروشنده تأیید شوند.</div>' +
        '</div>' +
      '</div>' +
      '<div class="detail-lower">' +
        '<section class="detail-specs"><h3>مشخصات محصول</h3><table><tbody>' + specRows + '</tbody></table></section>' +
        '<section class="detail-reviews"><div class="detail-reviews-head"><div><h3>نظرها و امتیازها</h3><small>نظرهای ثبت‌شده فقط در همین مرورگر ذخیره می‌شوند.</small></div><span>' + new Intl.NumberFormat('fa-IR').format(reviewsForProduct(id).length) + ' نظر</span></div>' +
          '<div class="detail-reviews-list" id="detailReviewsList">' + reviewMarkup(id) + '</div>' +
          '<form class="product-review-form" id="productReviewForm" data-product-id="' + product.id + '">' +
            '<h4>ثبت تجربه و نظر شما</h4><div class="review-fields">' +
              '<label>نام شما<input name="reviewerName" maxlength="40" required placeholder="نام نمایشی" /></label>' +
              '<label>امتیاز<select name="reviewRating" required><option value="5">۵ ستاره</option><option value="4">۴ ستاره</option><option value="3">۳ ستاره</option><option value="2">۲ ستاره</option><option value="1">۱ ستاره</option></select></label>' +
            '</div><label>متن نظر<textarea name="reviewText" rows="3" maxlength="500" required placeholder="تجربه خود را درباره این محصول بنویسید..."></textarea></label>' +
            '<button class="btn btn-dark" type="submit">ثبت نظر <span>↗</span></button>' +
          '</form>' +
        '</section>' +
      '</div>' +
    '</div>';
  $('#overlay').classList.add('show');
  $('#quickModal').classList.add('open');
  document.body.style.overflow = 'hidden';
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('product', String(id));
    window.history.pushState({ product: id }, '', url.toString());
  }
}
function closeModal(updateUrl = true) {
  $('#quickModal').classList.remove('open');
  if (updateUrl) {
    const url = new URL(window.location.href);
    if (url.searchParams.has('product')) {
      url.searchParams.delete('product');
      window.history.replaceState({}, '', url.toString());
    }
  }
  if (!$('#cartDrawer').classList.contains('open') && !$('#notificationPanel').classList.contains('open')) {
    $('#overlay').classList.remove('show');
    document.body.style.overflow = '';
  }
}


$('#productGrid').addEventListener('click', event => {
  const addButton = event.target.closest('[data-add]');
  const wishButton = event.target.closest('[data-wish]');
  const quickButton = event.target.closest('[data-quick]');
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (wishButton) {
    const id = Number(wishButton.dataset.wish);
    wishlist = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist, id];
    $('#wishCount').textContent = new Intl.NumberFormat('fa-IR').format(wishlist.length);
    renderProducts();
    showToast(wishlist.includes(id) ? 'به فهرست علاقه‌مندی‌ها اضافه شد.' : 'از فهرست علاقه‌مندی‌ها حذف شد.');
    if (wishlist.includes(id)) pushNotification('علاقه‌مندی جدید', products.find(entry => entry.id === id).name + ' به فهرست علاقه‌مندی‌ها اضافه شد.');
  }
  if (quickButton) quickView(Number(quickButton.dataset.quick));
});

$('#cartItems').addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-qty]');
  const removeButton = event.target.closest('[data-remove]');
  if (event.target.closest('#continueShopping')) closeCart();
  if (quantityButton) {
    const item = cart.find(entry => entry.id === Number(quantityButton.dataset.qty));
    item.qty += Number(quantityButton.dataset.change);
    if (item.qty <= 0) cart = cart.filter(entry => entry !== item);
    updateCart();
  }
  if (removeButton) {
    cart = cart.filter(entry => entry.id !== Number(removeButton.dataset.remove));
    updateCart();
  }
});

$('#filterTabs').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  activeFilter = button.dataset.filter;
  $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab === button));
  renderProducts();
});
$('#sortSelect').addEventListener('change', renderProducts);

$('#searchInput').addEventListener('input', () => {
  renderProducts();
  const value = $('#searchInput').value.trim();
  const matches = products.filter(product => product.name.toLocaleLowerCase('fa-IR').includes(value.toLocaleLowerCase('fa-IR'))).slice(0, 4);
  $('#searchSuggestions').innerHTML = value ? matches.map(product => '<button data-suggest="' + product.id + '" type="button">' + product.name + '</button>').join('') : '';
  $('#searchSuggestions').classList.toggle('show', Boolean(value) && matches.length > 0);
});
$('#searchSuggestions').addEventListener('click', event => {
  const button = event.target.closest('[data-suggest]');
  if (button) {
    quickView(Number(button.dataset.suggest));
    $('#searchSuggestions').classList.remove('show');
  }
});
$('#searchInput').addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    $('#searchInput').value = '';
    $('#searchSuggestions').classList.remove('show');
    renderProducts();
  }
});

$('#cartHeader').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
$('#overlay').addEventListener('click', () => { closeCart(); closeModal(); closeNotifications(); });
$('#closeModal').addEventListener('click', closeModal);
$('#modalContent').addEventListener('click', event => {
  const wishButton = event.target.closest('[data-detail-wish]');
  if (wishButton) {
    const id = Number(wishButton.dataset.detailWish);
    if (!wishlist.includes(id)) wishlist.push(id);
    $('#wishCount').textContent = new Intl.NumberFormat('fa-IR').format(wishlist.length);
    pushNotification('علاقه‌مندی جدید', products.find(item => item.id === id).name + ' ذخیره شد.');
    showToast('محصول به علاقه‌مندی‌ها اضافه شد.');
  }
});
$('#modalContent').addEventListener('submit', event => {
  if (event.target.id !== 'productReviewForm') return;
  event.preventDefault();
  const form = event.target;
  const id = Number(form.dataset.productId);
  const name = form.elements.reviewerName.value.trim();
  const rating = Number(form.elements.reviewRating.value);
  const reviewText = form.elements.reviewText.value.trim();
  if (!name || !reviewText || !rating) return;
  const list = reviewsForProduct(id);
  list.push({ name, rating, text: reviewText, date: new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date()) });
  productReviews[String(id)] = list.slice(-50);
  localStorage.setItem('nova-product-reviews', JSON.stringify(productReviews));
  quickView(id, false);
  pushNotification('نظر شما ثبت شد', 'نظر شما در این مرورگر ذخیره شد و در دیگر دستگاه‌ها نمایش داده نمی‌شود.');
  showToast('نظر شما در همین مرورگر ذخیره شد.');
});
$('#modalContent').addEventListener('click', event => {
  const button = event.target.closest('[data-modal-add]');
  if (button) {
    addToCart(Number(button.dataset.modalAdd));
    closeModal();
    openCart();
  }
});
$('#checkoutButton').addEventListener('click', () => showToast('این نسخه نمایشی است؛ برای دریافت سفارش واقعی باید درگاه پرداخت متصل شود.'));
$('#wishlistHeader').addEventListener('click', () => {
  activeFilter = 'All';
  $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.filter === 'All'));
  renderProducts();
  showToast(wishlist.length ? 'تعداد محصولات علاقه‌مندی: ' + new Intl.NumberFormat('fa-IR').format(wishlist.length) : 'هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌ای.');
  $('#shop').scrollIntoView({ behavior: 'smooth' });
});
$('#menuToggle').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$('#mobileNav').addEventListener('click', event => {
  if (event.target.tagName === 'A') $('#mobileNav').classList.remove('open');
});

$$('.category-card').forEach(card => {
  card.addEventListener('click', () => {
    const category = card.dataset.category;
    activeFilter = category === 'Refrigerators' ? 'Kitchen' : category;
    $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.filter === activeFilter));
    renderProducts();
  });
});

$('#doorControl').addEventListener('click', () => {
  const fridge = $('#fridgeStage .fridge');
  fridge.classList.toggle('open');
  $('#doorControl').innerHTML = fridge.classList.contains('open') ? '<span>↻</span> بستن نمایش یخچال' : '<span>↻</span> نمایش فضای یخچال';
  showToast(fridge.classList.contains('open') ? 'نگاهی به فضای داخلی آشپزخانه هوشمند.' : 'نمایش یخچال بسته شد.');
});

let temperature = 22;
$('#tempDown').addEventListener('click', () => {
  temperature = Math.max(16, temperature - 1);
  $('#tempValue').textContent = new Intl.NumberFormat('fa-IR').format(temperature) + '°';
});
$('#tempUp').addEventListener('click', () => {
  temperature = Math.min(30, temperature + 1);
  $('#tempValue').textContent = new Intl.NumberFormat('fa-IR').format(temperature) + '°';
});
$('#brewButton').addEventListener('click', () => {
  const machine = $('.coffee-machine');
  machine.classList.add('brewing');
  showToast('قهوه تو در حال آماده‌شدن است…');
  setTimeout(() => machine.classList.remove('brewing'), 3500);
});
$('#cleanButton').addEventListener('click', () => {
  $('.vacuum-visual').animate([{ transform: 'translateX(12px)' }, { transform: 'translateX(-18px)' }, { transform: 'translateX(12px)' }], { duration: 1100, iterations: 2 });
  showToast('مکش هوشمند فعال شد؛ گردوغبار خداحافظ!');
});
$('#newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#newsletterMessage').textContent = 'ایمیلت ثبت شد؛ به جمع همراهان نُوا خوش آمدی.';
  $('#emailInput').value = '';
  showToast('از همراهی تو ممنونیم!');
});

const reviews = [
  ['«توضیحات محصولات و مقایسه گزینه‌ها کمک کرد با خیال راحت‌تری انتخاب کنم. دنبال وسیله‌ای بودم که هم کاربردی باشد و هم با فضای خانه هماهنگ شود.»', 'نگار م.', 'تهران', 'ن م'],
  ['«راهنمای خرید روشن و توضیحات کاربردی باعث شد انتخاب دقیق‌تری داشته باشم. تجربه بررسی محصولات برایم ساده و دل‌نشین بود.»', 'مهدی ر.', 'بوشهر', 'م ر'],
  ['«طراحی زیبا در کنار کارایی، همان چیزی بود که برای خانه‌مان می‌خواستیم. مقایسه ویژگی‌ها تصمیم‌گیری را آسان‌تر کرد.»', 'سارا ک.', 'شیراز', 'س ک'],
];
let reviewIndex = 0;
function setReview() {
  const review = reviews[reviewIndex];
  $('.testimonial-card blockquote').textContent = review[0];
  $('.reviewer b').textContent = review[1];
  $('.reviewer small').textContent = 'نمونه نمایشی · ' + review[2];
  $('.review-avatar').textContent = review[3];
  $('.review-controls>span').innerHTML = new Intl.NumberFormat('fa-IR').format(reviewIndex + 1) + ' <i>/</i> ۰۳';
}
$('#reviewPrev').addEventListener('click', () => {
  reviewIndex = (reviewIndex + reviews.length - 1) % reviews.length;
  setReview();
});
$('#reviewNext').addEventListener('click', () => {
  reviewIndex = (reviewIndex + 1) % reviews.length;
  setReview();
});
$('#showMore').addEventListener('click', () => showToast('در حال مشاهده مجموعه محصولات منتخب نُوا هستی.'));

window.addEventListener('popstate', () => {
  const productId = Number(new URLSearchParams(window.location.search).get('product'));
  if (productId) quickView(productId, false);
  else closeModal(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeCart();
    closeModal();
    closeNotifications();
    $('#searchSuggestions').classList.remove('show');
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('#searchInput').focus();
  }
});

renderProducts();
updateCart();
renderNotifications();
const initialProductId = Number(new URLSearchParams(window.location.search).get('product'));
if (initialProductId) quickView(initialProductId, false);
