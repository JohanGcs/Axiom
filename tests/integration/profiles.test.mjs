import test from "node:test";
import assert from "node:assert/strict";
import {clients, fixture} from "../local-stack.mjs";

test("local signup, RLS, profile invariants and concurrent edits", async t => {
  const {admin, guest} = clients();
  const anonymous = guest();
  const signup = await anonymous.auth.signUp({
    email: crypto.randomUUID()+"@example.com", password: crypto.randomUUID()+"1aA!"
  });
  if (signup.data.user?.id) await admin.auth.admin.deleteUser(signup.data.user.id);
  assert.ok(signup.error);
  const fields = {locale:"es",theme:"auto",timezone:"America/Bogota"};
  assert.ok((await anonymous.from("profiles").select()).error);
  assert.ok((await anonymous.from("profiles").insert(fields)).error);
  const users = [];
  for (const db of [guest(),guest()]) {
    const {id,email,password} = await fixture(admin);
    t.after(async () => assert.equal((await admin.auth.admin.deleteUser(id)).error, null));
    assert.ok((await db.auth.signInWithPassword({email,password:crypto.randomUUID()})).error);
    assert.equal((await db.auth.signInWithPassword({email,password})).error,null);
    assert.equal((await db.from("profiles").insert(fields)).error,null);
    assert.ok((await db.from("profiles").insert(fields)).error);
    users.push({id,db});
  }
  for (const {id,db} of users) {
    const other = users.find(u => u.id !== id).id;
    const table = () => db.from("profiles");
    assert.deepEqual((await table().select("user_id")).data,[{user_id:id}]);
    assert.deepEqual((await table().select().eq("user_id",other)).data,[]);
    assert.deepEqual((await table().update({locale:"en"}).eq("user_id",other).select()).data,[]);
    for (const patch of [{user_id:other},{planning_revision:3},{version:9},{timezone:"Bad/Zone"}]) {
      assert.ok((await table().update(patch).eq("user_id",id)).error);
    }
    assert.ok((await table().delete().eq("user_id",id)).error);
    const edit = () => table().update({timezone:"UTC"}).eq("user_id",id).eq("version",1).select("version");
    const results = await Promise.all([edit(),edit()]);
    assert.ok(results.every(r => !r.error));
    assert.deepEqual(results.flatMap(r=>r.data),[{version:2}]);
    await db.auth.signOut();
    assert.ok((await table().select()).error);
  }
});
