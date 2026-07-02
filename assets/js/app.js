const cl = console.log;

const commentform = document.getElementById('commentform');
const emailcontrol = document.getElementById('email');
const bodycontrol = document.getElementById('body');
const namecontrol = document.getElementById('name');
const postIdcontrol = document.getElementById('postId');
const addBtn = document.getElementById('addBtn');
const uptBtn = document.getElementById('uptBtn');
const commentContainer = document.getElementById('commentContainer');
const spinner =document.getElementById('spinner');


const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const COMMENT_URL = `${BASE_URL}/comments.json`

let CommentArr = [];

function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
};


function CreateComments(arr){
    let result = ''
    arr.forEach(C => {
        result+=`
        <div class="col-md-3 mb-3" id='${C.id}'>
			<div class="card h-100">
				<div class="card-header">
					<h3>${C.name}</h3>
				</div>

				<div class="card-body">
					<p>${C.body}</p>

                    <hr>

					<h6 class='bg-success text-white p-2'>${C.email}</h6>
				</div>

				<div class="card-footer  d-flex justify-content-between">
                    <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                    <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                </div>
			</div>
		</div>
        `
    });

    commentContainer.innerHTML = result
};


function fetchComments(){
    spinner.classList.remove('d-none')

    fetch(COMMENT_URL,{
        method: 'GET',
        headers: {
            'content-type':'application/json'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        for (const key in res) {
            res[key].id = key
            CommentArr.unshift(res[key])
        }
        CreateComments(CommentArr)
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};
fetchComments();


function oncommentSubmit(eve){
    eve.preventDefault();

    let new_obj ={
        name: namecontrol.value,
        body: bodycontrol.value,
        email: emailcontrol.value,
        postId : postIdcontrol.value
    }

    spinner.classList.remove('d-none')

    fetch(COMMENT_URL,{
        method: 'POST',
        body: JSON.stringify(new_obj),
        headers:{
            'content-type':'application/json'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        new_obj.id = res.name

        SingleCommentCreate(new_obj)
        commentform.reset();
        snackbar(`New Comment with id ${new_obj.id} is Created successfully..`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};

function SingleCommentCreate(obj){
    let col = document.createElement('div')
    col.className = "col-md-3 mb-3"
    col.id = obj.id
    col.innerHTML = `
    <div class="card h-100">
				<div class="card-header">
					<h3>${obj.name}</h3>
				</div>

				<div class="card-body">
					<p>${obj.body}</p>

                    <hr>

					<h6 class='bg-success text-white p-2'>${obj.email}</h6>
				</div>

				<div class="card-footer  d-flex justify-content-between">
                    <button onclick='onEdit(this)' class="btn btn-primary btn-sm">Edit</button>
                    <button onclick='onDelete(this)' class="btn btn-danger btn-sm">Delete</button>
                </div>
			</div>
    `
    commentContainer.prepend(col)
};

function onEdit(eve){
    let edit_id = eve.closest('.col-md-3').id
    localStorage.setItem('edit_id',edit_id)

    let edit_url = `${BASE_URL}/comments/${edit_id}.json`

    spinner.classList.remove('d-none')

    fetch(edit_url,{
        method: 'GET',
        headers:{
            'content-type':'application/json'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        namecontrol.value = res.name;
        bodycontrol.value =res.body;
        emailcontrol.value = res.email;
        postIdcontrol.value = res.postId;

        commentform.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })

        addBtn.classList.add('d-none');
        uptBtn.classList.remove('d-none')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};


function onUpdate(){
    let update_id = localStorage.getItem('edit_id');

    let update_url = `${BASE_URL}/comments/${update_id}.json`

    let update_obj = {
        name: namecontrol.value,
        body: bodycontrol.value,
        email: emailcontrol.value,
        postId : postIdcontrol.value,
        id: update_id
    }

    spinner.classList.remove('d-none')

    fetch(update_url,{
        method: 'PATCH',
        body: JSON.stringify(update_obj),
        headers:{
            'content-type':'application/json'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        let col = document.getElementById(update_id)
        col.querySelector('.card-header h3').innerHTML = update_obj.name;
        col.querySelector('.card-body p').innerHTML = update_obj.body;
        col.querySelector('.card-body h6').innerHTML = update_obj.email;

        col.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        addBtn.classList.remove('d-none');
        uptBtn.classList.add('d-none')
        commentform.reset()
        localStorage.removeItem('edit_id');
        snackbar(`Comment with id ${update_id} is updated successfully..`,'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
};


function onDelete(eve){
    Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
    if (result.isConfirmed) {

    let delete_id = eve.closest('.col-md-3').id

    let delete_url = `${BASE_URL}/comments/${delete_id}.json`

    spinner.classList.remove('d-none')

    fetch(delete_url,{
        method: 'DELETE',
        headers:{
            'content-type':'application/json'
        }
    })
    .then(res=>{
        if(res.ok){
            return res.json()
        }
    })
    .then(res=>{
        eve.closest('.col-md-3').remove()
        snackbar(`comment with id ${delete_id} is deleted successfully..`, 'success')
    })
    .catch(err=>{
        snackbar(err,'error')
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
    }
});
};



commentform.addEventListener('submit',oncommentSubmit);
uptBtn.addEventListener('click', onUpdate);