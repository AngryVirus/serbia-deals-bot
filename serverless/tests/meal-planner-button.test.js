import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,message} from './fixtures.js';
import {Bot,MEAL_PLANNER_URL} from '../tgcloud/lib/bot.js';

test('main menu opens the meal planner as a Telegram Web App button',async()=>{
 const f=await fixture();
 await new Bot(f).handle(message(555,'/start'));
 const buttons=f.sent.flatMap(p=>p.reply_markup?.inline_keyboard?.flat()||[]);
 const planner=buttons.find(b=>b.web_app);
 assert(planner,'web_app button missing');
 assert.equal(planner.web_app.url,MEAL_PLANNER_URL);
 assert.equal(planner.callback_data,undefined);
 assert.match(MEAL_PLANNER_URL,/^https:\/\//);
});
