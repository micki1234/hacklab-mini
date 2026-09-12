import { getStore } from '@netlify/blobs';
import { communityService } from '../../../server/community.js';

export function createOnlineCommunity(storeFactory = () => getStore({name:'hacklab-community-v1',consistency:'strong'})) {
return communityService({
  async read(){return await storeFactory().get('state',{type:'json'}) || {players:{}};},
  async update(change){
    const store=storeFactory();
    for(let attempt=0;attempt<8;attempt++){
      const current=await store.getWithMetadata('state',{type:'json'});
      const state=current?.data || {players:{}};
      const result=change(state);
      const saved=await store.setJSON('state',state,current ? {onlyIfMatch:current.etag} : {onlyIfNew:true});
      if(saved.modified && saved.etag) return result;
      if(saved.modified) throw new Error('Community storage did not confirm the save. Please retry.');
    }
    throw new Error('Several hackers are saving at once. Please retry.');
  }
});

}
export const onlineCommunity=createOnlineCommunity();
