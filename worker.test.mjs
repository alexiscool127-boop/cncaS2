import assert from "node:assert/strict";
import {test} from "node:test";
import worker from "./worker.mjs";

test("the retired Worker refuses every legacy route, including old public AI calls", async () => {
  const routes=["/public/answer","/public/diagram","/public/explain","/answer","/diagram","/explain","/v1/health","/"];
  for(const route of routes){
    const request=new Request("https://legacy.example.workers.dev"+route,{method:"POST"});
    const response=await worker.fetch(request,{});
    assert.equal(response.status,410,route);
    assert.match((await response.json()).error,/retired/i);
    assert.equal(response.headers.get("cache-control"),"no-store");
    assert.equal(response.headers.get("x-content-type-options"),"nosniff");
  }
});

test("the legacy Worker makes no AI calls even with old bindings or tokens available", async () => {
  let invoked=false;
  const env={
    BETA_INVITE:"old-token",
    AI:{async run(){invoked=true;throw Error("AI should not run");}},
    LIMIT:{async limit(){invoked=true;throw Error("Rate limiter should not run");}}
  };
  const request=new Request("https://legacy.example.workers.dev/public/answer",{
    method:"POST",
    headers:{Authorization:"Bearer old-token","Content-Type":"application/json"},
    body:JSON.stringify({stem:"Test",choices:["A","B"],multiple:false})
  });
  const response=await worker.fetch(request,env);
  assert.equal(response.status,410);
  assert.equal(invoked,false);
});
