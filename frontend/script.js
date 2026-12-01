const input =document.querySelector('#input');
const chatContainer = document.querySelector('#chat-container');
const askBtn=document.querySelector('#ask');
const threadId=Date.now().toString(36)+Math.random.toString(36).substring(2,8);





console.log(input);



input?.addEventListener('keyup',handleEnter);
askBtn?.addEventListener('click',handleAsk);

const loading = document.createElement('div');
loading.className='my-6 animate-pulse'
loading.textContent='Thinking...'





 async function generate(text){

//   1) append message to ui
//   2) send it to the LLM
//   3) Append response to the UI

    const msg = document.createElement('div');
    msg.className=`my-6 bg-neutral-800 p-3 rounded-xl ml-auto max-w-fit`
    msg.textContent=text;
    chatContainer?.appendChild(msg);
    input.value='';

    chatContainer?.appendChild(loading);


    // Call server
    const assistanceMessage=await callServer(text);
    

     const assistanceMsgElm= document.createElement('div');
    assistanceMsgElm.className=`max-w-fit`;
    assistanceMsgElm.textContent=assistanceMessage;
    loading.remove();

    chatContainer?.appendChild(assistanceMsgElm);
    input.value='';




}


async function callServer(inputText){

    const response = await fetch('http://localhost:3001/chat',{
        method:"POST",
        headers:{
            'content-type':'application/json',

        },
        body:JSON.stringify({threadId:threadId,message:inputText})


    });

    if(!response.ok){
        throw new Error("Error genertatin the response");

    }

    const result=await response.json();
    return result.message;






}

async function handleEnter(e){
    
    if(e.key==='Enter'){
        const text=input?.value.trim();
        if(!text){
            return;

        }


       await generate(text);


    }


}


async function handleAsk(e){

     const text=input?.value.trim();
     if(!text){
        return;
     }
     
      await generate(text);
    
}