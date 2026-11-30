import Groq from "groq-sdk";
import dotenv from "dotenv";
import {tavily} from "@tavily/core";
import readline from 'node:readline/promises';



const result = dotenv.config();
console.log("Dotenv loaded:", !result.error);
console.log("API key exists:", Boolean(process.env.GROQ_API_KEY));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const tvly =tavily({apiKey:process.env.TAVILY_API_KEY});


async function main() {

    const rl=readline.createInterface({
        input:process.stdin,
        output:process.stdout
    })


    const messages=[
      {
        role: "system",
        content: `You are a smart personal assistant who answer the asked questions.
        You have access to following tools:
        1) searchWeb({query}:{query:string}) //Search the latest inofrmation and realtime data on the internet.
          Instructions:
  - Use webSearch whenever real-time information is required.
  - After receiving search results, provide a clear answer.
  - Always respond in natural conversational language.
  - Do not use Markdown tables.
  - Avoid unnecessary headings and bullet points.
  - Keep answers short, simple and informative.
        current datetime:${new Date().toUTCString()}
  `,
      },
    //   {
    //     role: "user",
    //     content: `what is  the wheather of bulandshahr
    //     `,
       
    //   },
    ];

    while(true){
        const question =await rl.question('You:')
        messages.push({
            role:'user',
            content:question,
        })

        //bye

        if(question==='bye'){
            break;
        }

    
    while(true){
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
    console.log(`Assistant:${completion.choices[0].message.content}`);

    break;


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
rl.close();


}

main();

// tool is nothing but a function
async function webSearch({ query }) {
  //Here we will do tavily api call

  console.log('Calling web search...');
    const response= await tvly.search(query);

//   console.log('Response:',response);

  const finalResult=response.results.map(result=>result.content).join('\n\n');









  return finalResult;
}
