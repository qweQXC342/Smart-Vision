const fileInput=document.getElementById('fileInput');
const chooseBtn=document.getElementById('chooseBtn');
const dropzone=document.getElementById('dropzone');
const previewPanel=document.getElementById('previewPanel');
const preview=document.getElementById('preview');
const fileName=document.getElementById('fileName');
const recognizeBtn=document.getElementById('recognizeBtn');
const loadingPanel=document.getElementById('loadingPanel');
const resultPanel=document.getElementById('resultPanel');
const errorBox=document.getElementById('error');
let currentFile=null;
let previewUrl=null;

function showError(message){errorBox.textContent=message;errorBox.classList.remove('hidden')}
function clearError(){errorBox.textContent='';errorBox.classList.add('hidden')}
function openPicker(){fileInput.click()}
chooseBtn.addEventListener('click',openPicker);
dropzone.addEventListener('click',e=>{if(e.target===dropzone||e.target.closest('.upload-icon')||e.target.closest('h2')||e.target.closest('p'))openPicker()});
fileInput.addEventListener('change',()=>{if(fileInput.files[0])setFile(fileInput.files[0])});

function setFile(file){
  clearError();
  const allowed=['image/jpeg','image/png','image/webp'];
  if(!allowed.includes(file.type)){showError('Этот формат не поддерживается. Выберите JPG, PNG или WEBP.');fileInput.value='';return}
  if(file.size>10*1024*1024){showError('Файл слишком большой. Максимальный размер для демонстрации — 10 МБ.');fileInput.value='';return}
  currentFile=file;
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  previewUrl=URL.createObjectURL(file);
  preview.src=previewUrl;
  fileName.textContent=file.name;
  dropzone.classList.add('hidden');
  resultPanel.classList.add('hidden');
  loadingPanel.classList.add('hidden');
  previewPanel.classList.remove('hidden');
}
['dragenter','dragover'].forEach(evt=>dropzone.addEventListener(evt,e=>{e.preventDefault();dropzone.classList.add('drag')}));
['dragleave','drop'].forEach(evt=>dropzone.addEventListener(evt,e=>{e.preventDefault();dropzone.classList.remove('drag')}));
dropzone.addEventListener('drop',e=>{const file=e.dataTransfer.files[0];if(file)setFile(file)});
document.getElementById('removeBtn').addEventListener('click',reset);
document.getElementById('againBtn').addEventListener('click',reset);
document.getElementById('newImageBtn').addEventListener('click',reset);

recognizeBtn.addEventListener('click',()=>{
  if(!currentFile)return;
  clearError();
  previewPanel.classList.add('hidden');
  loadingPanel.classList.remove('hidden');
  recognizeBtn.disabled=true;
  // Демонстрация UX-состояния. Здесь должен быть запрос к серверному endpoint,
  // который обращается к DeepSeek API. Реальное распознавание не выполняется.
  window.setTimeout(()=>{
    loadingPanel.classList.add('hidden');
    document.getElementById('resultImage').src=previewUrl;
    document.getElementById('resultTitle').textContent='Демонстрационный объект';
    document.getElementById('resultDescription').textContent='Здесь будет показано название объекта и краткое описание, полученные от модели искусственного интеллекта. В текущем прототипе ответ условный.';
    resultPanel.classList.remove('hidden');
    recognizeBtn.disabled=false;
  },1300);
});
function reset(){
  currentFile=null;
  fileInput.value='';
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
  previewPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
  loadingPanel.classList.add('hidden');
  dropzone.classList.remove('hidden');
  clearError();
}
