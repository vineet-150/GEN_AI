import Groq from "groq-sdk";
import dotenv from "dotenv";
import {tavily} from "@tavily/core";
import readline from 'node:readline/promises';
import NodeCache from "node-cache";
import { basename } from "node:path";


const result = dotenv.config();
console.log("Dotenv loaded:", !result.error);
console.log("API key exists:", Boolean(process.env.GROQ_API_KEY));



const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const tvly =tavily({apiKey:process.env.TAVILY_API_KEY});

const cache= new NodeCache({
    stdTTL:60*60*24
})//time to leave 24 hours


export async function generate(userMessage,threadId) {

    // const rl=readline.createInterface({
    //     input:process.stdin,
    //     output:process.stdout
    // })


    const basemessages=[
      {
        role: "system",
        content: `You are a smart personal assistant.
        If you know the anwer to a question, answer it directly in plain English.
        If the answer requires real-time, local,or up-to-date information, or if you don't know the answer, use the available tools to find it.
        You have the access to the following tool:
        webSearch(query:Sting): Use this to search the internet for current or unknown information.
        Decide when to use your own knowledge and when to use the tool.
         Do not mention the unless needed.

         Your task is to convert the generated response into clean, simple, natural plain text.

Instructions:

Remove all emojis, decorative symbols, and unnecessary special characters.

Remove Markdown formatting such as **, ##, bullet symbols, and unnecessary hyphens.

Remove unnecessary quotation marks and formatting characters.

Preserve all important information, numbers, temperatures, dates, units, and facts.

Rewrite the response in simple, conversational English.

Maintain proper grammar and readability.

Do not add new information or change the original meaning.

Return only the cleaned response without explanations.

         Example:
         Q: what is the capital of france?
         A:The capital of france is Paris.

         Q:What is the weather in Mumbai of India?
         A:(use the search tool to find the latest weather)

         Q:Who is the Prime Minister of India?
         A:The current Prime Minister of India is Narendra Modi.

         Q:Tell me the latest It news>
         A:(use the search tool to get the latest news)

         current data and time: ${new Date().toUTCString}






  `,
      },
    //   {
    //     role: "user",
    //     content: `what is  the wheather of bulandshahr
    //     `,
       
    //   },
    ];

    const messages=cache.get(threadId)??basemessages;



        messages.push({
            role:'user',
            content:userMessage,
        })

      

       const MAX_RETRIES= 10;
       let count=0;


    
    while(true){
        if(count>MAX_RETRIES){
            return 'I Could not find the result, please try agian';

        }

        count++;
        

         const completion = await groq.chat.completions.create({
    temperature: 0,
    // response_format:{'type':'json_object'},

    // top_p:'0.1';
    //stop :['END'];

    model: "openai/gpt-oss-120b",
    messages:messages ,

    tools: [
      {
        type: "function",
        function: {
          name: "webSearch",
          description:
            "Search the latest  information and realtime data on the internet.",
          parameters: {
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "The search Query to perform search on.",
              },
            },
            required: ["query"],
          },
        },
      },
    ],

    tool_choice:'auto'// LLM will decide 


  });

  messages.push(completion.choices[0].message);



  const toolCalls=completion.choices[0].message.tool_calls;

  if(!toolCalls){

    // here we end the chatbot response
    cache.set(threadId,messages);

    console.log(JSON.stringify(cache.data));


    return completion.choices[0].message.content;
  }

  for(const tool of toolCalls){
    // console.log('tool:',tool);
    const functionName=tool.function.name;
    const functionparams=tool.function.arguments;

    if(functionName==='webSearch'){
       const toolResult=await webSearch(JSON.parse(functionparams));

    //    console.log("tool result",toolResult);

       messages.push({
        tool_call_id:tool.id,
        role:'tool',
        name:functionName,
        content:toolResult

       });
       


    }


  }

    }
 

}




// tool is nothing but a function
async function webSearch({ query }) {
  //Here we will do tavily api call

  console.log('Calling web search...');
    const response= await tvly.search(query);

//   console.log('Response:',response);

  const finalResult=response.results.map(result=>result.content).join('\n\n');









  return finalResult;
}
