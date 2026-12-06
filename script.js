let auth,db; let initializeApp,getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendPasswordResetEmail,signOut,updateProfile,getFirestore,doc,setDoc,onSnapshot,collection,addDoc,deleteDoc,arrayUnion,arrayRemove,serverTimestamp,query,orderBy,limit;
const hobbies=[['Du lịch','🌏','Khám phá','Chia sẻ những hành trình và địa điểm thú vị.'],['Nhiếp ảnh','📷','Sáng tạo','Lưu giữ khoảnh khắc qua ống kính.'],['Âm nhạc','🎧','Giải trí','Khám phá giai điệu và nhạc cụ.'],['Đọc sách','📚','Giải trí','Cùng đọc và trao đổi về những cuốn sách hay.'],['Hội họa','🎨','Sáng tạo','Thỏa sức sáng tạo với màu sắc.'],['Thể thao','🏸','Khám phá','Kết nối qua các hoạt động vận động.']];
const photos=["1476514525535-07fb3b4ae5f1","1516035069371-29a1b244cc32","1493225457124-a3eb161ffa5f","1507842217343-583bb7270b66","1513364776144-60967b0f800f","1461896836934-ffe607ba8211"];
const $=id=>document.getElementById(id);function load(key){try{const data=JSON.parse(localStorage.getItem(key));return Array.isArray(data)?data:[]}catch{return []}}let favorites=[],joined=[],posts=[],user=null,ready=false,stopPosts=()=>{};
function requireUser(){if(user&&ready)return true;location.hash='accountPage';status('Vui lòng đăng nhập và chờ tải dữ liệu.');return false}
function status(t){$('authStatus').textContent=t}
function fail(e){console.error(e);status('Không thể thực hiện: '+(e.code||e.message));alert('Thao tác chưa thành công: '+(e.code||e.message))}
async function toggleList(kind,name){if(!requireUser())return;const u=user.uid;const ref=doc(db,'users',u);try{await setDoc(ref,{[kind]: (kind==='joined'?joined:favorites).includes(name)?arrayRemove(name):arrayUnion(name)},{merge:true});}catch(e){fail(e)}}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')}
function render(){ $('cards').replaceChildren();for(const [name,emoji,cat,desc] of hobbies){if(!norm(name).includes(norm($('search').value))||($('filter').value!=='all'&&$('filter').value!==cat))continue;const el=document.createElement('article');el.className='tile';el.innerHTML=`<div class="photo"><img loading="lazy" alt="${name}" src="https://images.unsplash.com/photo-${photos[hobbies.findIndex(x=>x[0]===name)]}?w=700&auto=format&fit=crop"><span>${cat}</span></div><h3>${name}</h3><p>${desc}</p>`;const b=document.createElement('button');b.textContent=joined.includes(name)?'✓ Đã tham gia · Rời nhóm':'Tham gia nhóm ↗';b.className=joined.includes(name)?'joined':'';b.onclick=()=>{toggleList('joined',name)};el.append(b, favoriteButton(name));$('cards').append(el)}$('resultCount').textContent=$('cards').children.length+' sở thích phù hợp';$('groupCount').textContent=joined.length;$('postCount').textContent=posts.length;if(!$('cards').children.length)$('cards').textContent='Không tìm thấy sở thích phù hợp.';$('joined').textContent=joined.length?'Nhóm đã tham gia: '+joined.join(' • '):'Bạn chưa tham gia nhóm nào.'; $('posts').replaceChildren();for(const post of posts){const el=document.createElement('article');el.className='post';const title=document.createElement('strong');title.textContent=post.author;const p=document.createElement('p');p.textContent=post.message;const b=document.createElement('button');b.textContent='Xóa bài';b.onclick=()=>{if(requireUser())deleteDoc(doc(db,'posts',post.id)).catch(fail)};el.append(title,p);if(user&&post.userId===user.uid)el.append(b);$('posts').append(el)} renderFavorites();}$('search').oninput=render;$('filter').onchange=render;$('postForm').onsubmit=e=>{e.preventDefault();if(!requireUser())return;const author=$('author').value.trim(),message=$('message').value.trim();if(!author||!message){alert('Vui lòng nhập đầy đủ thông tin.');return}if(!requireUser())return;addDoc(collection(db,'posts'),{author:user.displayName||'Thành viên',message,userId:user.uid,createdAt:serverTimestamp()}).then(()=>{$('message').value='';$('charCount').textContent='0 / 500 ký tự'}).catch(fail)};render();

$('message').addEventListener('input',()=>{$('charCount').textContent=$('message').value.length+' / 500 ký tự'});

function route(){let id=location.hash.slice(1);if(id==='collection')id='discover';if(!['discover','community','lab','favorites','accountPage'].includes(id))id='discover';document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));if(location.hash==='#collection')requestAnimationFrame(()=>document.getElementById('collection').scrollIntoView());else window.scrollTo(0,0)}window.addEventListener('hashchange',route);route();function chips(){document.querySelectorAll('#chips button').forEach(b=>b.classList.toggle('active',b.dataset.cat===$('filter').value))}document.querySelectorAll('#chips button').forEach(b=>b.onclick=()=>{$('filter').value=b.dataset.cat;chips();render()});$('filter').onchange=()=>{chips();render()};
// Bộ sưu tập cá nhân
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function favoriteButton(name){const b=document.createElement('button');b.className='saveButton';b.textContent=favorites.includes(name)?'♥ Đã lưu · Bỏ lưu':'♡ Lưu sở thích';b.setAttribute('aria-pressed',favorites.includes(name));b.onclick=()=>{toggleList('favorites',name)};return b}
function renderFavorites(){const root=$('savedCards');root.replaceChildren();for(const [name,,cat,desc] of hobbies){if(!favorites.includes(name))continue;const el=document.createElement('article');el.className='tile';el.innerHTML=`<div class="photo"><img alt="${name}" loading="lazy" src="https://images.unsplash.com/photo-${photos[hobbies.findIndex(x=>x[0]===name)]}?w=700&auto=format&fit=crop"></div><h3>${name}</h3><p>${desc}</p>`;el.append(favoriteButton(name));root.append(el)}if(!favorites.length)root.textContent=user?'Chưa có sở thích được lưu.':'Đăng nhập để lưu và xem sở thích yêu thích.'}
// Trắc nghiệm giải trí
const questions=[['Bạn thích không gian nào?','Thiên nhiên','Không gian sáng tạo','Không gian yên tĩnh'],['Bạn muốn làm gì cuối tuần?','Khám phá nơi mới','Tạo tác phẩm','Đọc hoặc nghe nhạc'],['Bạn thích lưu giữ điều gì?','Trải nghiệm','Ý tưởng','Kiến thức']];
questions.forEach(([q,...opts],i)=>{const f=document.createElement('fieldset');const l=document.createElement('legend');l.textContent=q;f.append(l);opts.forEach((o,j)=>{const label=document.createElement('label');const input=document.createElement('input');input.type='radio';input.name='q'+i;input.value=j;input.required=true;label.append(input,' '+o);f.append(label)});$('questions').append(f)});
$('quiz').onsubmit=e=>{e.preventDefault();const scores=[0,0,0];for(const v of new FormData(e.target).values())scores[Number(v)]++;const max=Math.max(...scores);$('quizResult').textContent='Gợi ý: '+['Du lịch & Thể thao','Hội họa & Nhiếp ảnh','Đọc sách & Âm nhạc'].filter((_,i)=>scores[i]===max).join(' / ')+'. Đây là gợi ý giải trí.';persist('hc_quiz',[true]);badges()};
// Vòng quay
let rotation=0;const wheelImages = [
    "images/travel.jpg",
    "images/camera.jpg",
    "images/music.jpg",
    "images/book.jpg",
    "images/art.jpg",
    "images/sport.jpg"
];
const activities=['Lên ý tưởng cho một chuyến tham quan.','Chụp một bức ảnh thiên nhiên.','Khám phá một thể loại nhạc mới.','Đọc một chương sách yêu thích.','Vẽ một bức tranh nhỏ.','Thử một hoạt động vận động phù hợp.'];
hobbies.forEach(([name],i)=>{const s=document.createElement('div');s.className='wheelItem';const a=(i*60+30)*Math.PI/180;s.style.left=(50+32*Math.sin(a))+'%';s.style.top=(50-32*Math.cos(a))+'%';const img=document.createElement('img');img.src=wheelImages[i];img.alt='';const label=document.createElement('b');label.textContent=name;s.append(img,label);$('wheel').append(s)});
$('spin').onclick=()=>{const i=Math.floor(Math.random()*hobbies.length);const target=(360-i*60-30)%360;rotation+=720+(target-rotation%360+360)%360;$('wheel').style.transform=`rotate(${rotation}deg)`;$('spin').disabled=true;$('spinResult').textContent='Đang khám phá…';setTimeout(()=>{const img=document.createElement('img');img.src=wheelImages[i];img.alt=hobbies[i][0];const title=document.createElement('strong');title.textContent=hobbies[i][0];const desc=document.createElement('span');desc.textContent=activities[i];$('spinResult').replaceChildren(img,title,desc);
showReward(i);$('spin').disabled=false;persist('hc_spin',[true]);badges()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1650)};
// Thử thách và huy hiệu
const day=new Date().toLocaleDateString('sv-SE');const tasks=['Chụp một bức ảnh thiên nhiên.','Đọc một chương sách.','Vẽ một bức tranh nhỏ.','Khám phá một thể loại nhạc.','Lên ý tưởng cho một chuyến tham quan.','Thử một hoạt động vận động nhẹ.'];let done=load('hc_daily');$('dailyText').textContent=tasks[Math.floor(new Date(day+'T12:00:00Z').getTime()/86400000)%tasks.length];function badges(){const list=[];if(load('hc_quiz').length)list.push('Người khám phá');if(load('hc_spin').length)list.push('Thử điều mới');if(done.length)list.push('Một ngày sáng tạo');$('badges').replaceChildren();for(const name of list){const el=document.createElement('span');el.className='badgeItem';el.textContent=name;$('badges').append(el)}if(!list.length)$('badges').textContent='Hoàn thành hoạt động để nhận huy hiệu.';$('complete').disabled=done.includes(day);$('dailyStatus').textContent=done.includes(day)?'Đã hoàn thành hôm nay!':'Bạn đã hoàn thành '+done.length+' ngày.'} $('complete').onclick=()=>{if(!done.includes(day))done.push(day);persist('hc_daily',done);badges()};badges();
// Giao diện sáng tối
function theme(dark){document.body.classList.toggle('dark',dark);$('theme').setAttribute('aria-pressed',dark);$('theme').textContent=dark?'☀ Chế độ sáng':'◐ Chế độ tối'}theme(load('hc_theme')[0]===true);$('theme').onclick=()=>{const dark=!document.body.classList.contains('dark');theme(dark);persist('hc_theme',[dark])};

// Ảnh minh họa dự phòng cho ảnh trực tuyến
document.addEventListener('error',e=>{const img=e.target;if(img instanceof HTMLImageElement && img.src.includes('images.unsplash.com')){const i=photos.findIndex(id=>img.src.includes(id));if(i>=0)img.src=[
    "images/travel.jpg",
    "images/camera.jpg",
    "images/music.jpg",
    "images/book.jpg",
    "images/art.jpg",
    "images/sport.jpg"
][i]}},true);
const dailyImages = [
    "images/camera.jpg",
    "images/book.jpg",
    "images/art.jpg",
    "images/music.jpg",
    "images/travel.jpg",
    "images/sport.jpg"
];

const dailyIndex = Math.floor(
    new Date(day + 'T12:00:00Z').getTime()
    / 86400000
) % dailyImages.length;

$('dailyText').insertAdjacentHTML(
    'beforebegin',
    `<img class="dailyArt"
    src="${dailyImages[dailyIndex]}"
    alt="Thử thách hôm nay">`
);
let stopProfile=()=>{};
$('account').onclick=()=>location.hash='accountPage';
function authAvailable(){if(auth)return true;status('Firebase chưa kết nối. Kiểm tra Internet và tải lại trang.');return false;}
status('Đang kết nối Firebase…');
$('loginForm').onsubmit=async e=>{e.preventDefault();if(!authAvailable())return;try{await signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);e.target.reset()}catch(e){fail(e)}};
$('registerForm').onsubmit=async e=>{e.preventDefault();if(!authAvailable())return;try{const c=await createUserWithEmailAndPassword(auth,$('newEmail').value.trim(),$('newPassword').value);await updateProfile(c.user,{displayName:$('newName').value.trim()});$('memberName').textContent=c.user.displayName;$('author').value=c.user.displayName;e.target.reset()}catch(e){fail(e)}};
$('google').onclick=()=>{if(authAvailable())signInWithPopup(auth,new GoogleAuthProvider()).catch(fail)};
$('reset').onclick=async()=>{if(!authAvailable())return;const email=$('email').value.trim();if(!email){status('Nhập email vào ô đăng nhập trước.');return}try{await sendPasswordResetEmail(auth,email);status('Nếu tài khoản tồn tại, hãy kiểm tra email đặt lại mật khẩu.')}catch(e){fail(e)}};
$('logout').onclick=()=>{if(authAvailable())signOut(auth).catch(fail)};
async function connectFirebase(){try{
({initializeApp}=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'));
({getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendPasswordResetEmail,signOut,updateProfile}=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'));
({getFirestore,doc,setDoc,onSnapshot,collection,addDoc,deleteDoc,arrayUnion,arrayRemove,serverTimestamp,query,orderBy,limit}=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'));
const app=initializeApp({apiKey:'AIzaSyD32CCo3fxrG57wjylWLnxr3_5FanAySY0',authDomain:'hoppy-connect.firebaseapp.com',projectId:'hoppy-connect',storageBucket:'hoppy-connect.firebasestorage.app',messagingSenderId:'654648787622',appId:'1:654648787622:web:14e7943d30794baa332a67'});
auth=getAuth(app);db=getFirestore(app);
onAuthStateChanged(auth,u=>{stopProfile();stopPosts();user=u;ready=false;joined=[];favorites=[];posts=[];$('guest').hidden=!!u;$('member').hidden=!u;$('account').textContent=u?'Tài khoản':'Đăng nhập';$('author').value=u?(u.displayName||'Thành viên'):'';render();if(!u){status('Bạn chưa đăng nhập.');return} $('memberName').textContent=u.displayName||'Thành viên';$('memberEmail').textContent=u.email||'';status('Đã đăng nhập. Đang tải dữ liệu…');stopProfile=onSnapshot(doc(db,'users',u.uid),snap=>{if(user?.uid!==u.uid)return;const d=snap.data()||{};joined=Array.isArray(d.joined)?d.joined:[];favorites=Array.isArray(d.favorites)?d.favorites:[];ready=true;$('memberGroups').textContent='Nhóm đã tham gia: '+(joined.join(', ')||'Chưa có');status('Đã đăng nhập');render()},fail);stopPosts=onSnapshot(query(collection(db,'posts'),orderBy('createdAt','desc'),limit(50)),snap=>{if(user?.uid!==u.uid)return;posts=snap.docs.map(d=>({...d.data(),id:d.id}));render()},fail)});

}catch(e){auth=null;console.error(e);status('Không kết nối được Firebase. Kiểm tra Internet hoặc quyền tải gstatic.com, sau đó tải lại trang.');}}
connectFirebase();

function selectAuth(register){$('loginForm').hidden=register;$('registerForm').hidden=!register;$('showLogin').setAttribute('aria-pressed',String(!register));$('showRegister').setAttribute('aria-pressed',String(register));}
$('showLogin').onclick=()=>selectAuth(false);$('showRegister').onclick=()=>selectAuth(true);
// Hiệu ứng pháo giấy chúc mừng
function launchConfetti() {
    const layer = document.getElementById('confettiLayer');
    layer.replaceChildren();

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const colors = [
        '#FFD700',
        '#FF6584',
        '#4CAF50',
        '#42A5F5',
        '#AB47BC',
        '#FF9800'
    ];

    for (let n = 0; n < 120; n++) {
        const piece = document.createElement('div');

        piece.className = 'confettiPiece';

        piece.style.left = Math.random() * 100 + '%';
        piece.style.top = '-20px';

        piece.style.background =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.setProperty(
            '--x',
            (Math.random() * 500 - 250) + 'px'
        );

        piece.style.animationDelay =
            Math.random() * 0.7 + 's';

        layer.appendChild(piece);

        setTimeout(() => piece.remove(), 4000);
    }
}

// Hiển thị kết quả vòng quay
function showReward(i) {
    document.getElementById('rewardImage').src =
        wheelImages[i];

    document.getElementById('rewardImage').alt =
        hobbies[i][0];

    document.getElementById('rewardName').textContent =
        hobbies[i][0];

    document.getElementById('rewardDesc').textContent =
        activities[i];

    document.getElementById('rewardPopup')
        .classList.add('active');

    document.getElementById('acceptReward').focus();

    launchConfetti();
}

// Đóng cửa sổ kết quả
function hideReward() {
    document.getElementById('rewardPopup')
        .classList.remove('active');

    document.getElementById('confettiLayer')
        .replaceChildren();

    document.getElementById('spin').focus();
}

document.getElementById('closeReward').onclick =
    hideReward;

document.getElementById('acceptReward').onclick =
    hideReward;

document.getElementById('rewardPopup')
    .addEventListener('click', e => {
        if (e.target.id === 'rewardPopup') {
            hideReward();
        }
    });

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' &&
        document.getElementById('rewardPopup')
            .classList.contains('active')) {
        hideReward();
    }
});