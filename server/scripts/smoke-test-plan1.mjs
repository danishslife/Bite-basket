/**
 * Plan 1 API smoke test — run while server is on PORT from .env (default 5000).
 */
const API_ORIGIN =
  process.env.API_ORIGIN ||
  (process.env.API_BASE || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const BASE = process.env.API_BASE || `${API_ORIGIN}/api`;

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, body, headers: res.headers };
}

let passed = 0;
let failed = 0;

function ok(name, cond) {
  if (cond) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failed++;
    console.error(`✗ ${name}`);
  }
}

const jar = { cookie: "" };

function storeCookies(res) {
  const raw = res.headers.get("set-cookie");
  if (raw) jar.cookie = raw.split(";")[0];
}

async function main() {
  const health = await fetch(`${API_ORIGIN}/`);
  ok("health route", health.status === 200);

  const list = await req("/recipes");
  ok(
    "GET /recipes paginated",
    list.status === 200 && Array.isArray(list.body?.recipes),
  );
  ok(
    "pagination meta",
    typeof list.body?.total === "number" &&
      typeof list.body?.page === "number" &&
      typeof list.body?.totalPages === "number",
  );
  const firstId = list.body?.recipes?.[0]?._id;
  ok(
    "recipe list postedBy has no email",
    (list.body?.recipes ?? []).every((r) => r.postedBy?.email === undefined),
  );

  const facets = await req("/recipes/facets");
  ok(
    "GET /recipes/facets",
    facets.status === 200 && Array.isArray(facets.body?.cuisines),
  );

  const paged = await req("/recipes?limit=5&page=1");
  ok(
    "limit honored",
    paged.status === 200 && paged.body?.recipes?.length <= 5,
  );

  const searched = await req("/recipes?search=chicken");
  ok("search query", searched.status === 200 && Array.isArray(searched.body?.recipes));

  const easy = await req("/recipes?difficulty=Easy");
  ok(
    "difficulty filter",
    easy.status === 200 &&
      (easy.body?.recipes ?? []).every((r) => r.difficulty === "Easy"),
  );

  const timed = await req("/recipes?maxTime=30");
  ok(
    "maxTime filter",
    timed.status === 200 &&
      (timed.body?.recipes ?? []).every(
        (r) => r.prepTimeMinutes + r.cookTimeMinutes <= 30,
      ),
  );

  const noAuthMe = await req("/recipes/user/me");
  ok("GET /recipes/user/me requires auth", noAuthMe.status === 401);

  if (firstId) {
    const one = await req(`/recipes/${firstId}`);
    ok("GET /recipes/:id", one.status === 200 && one.body._id === firstId);
    ok("recipe detail postedBy has no email", one.body?.postedBy?.email === undefined);

    const bad = await req("/recipes/not-a-valid-id");
    ok("invalid id returns 400", bad.status === 400);
  }

  const badRegister = await req("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "x", email: "not-an-email", password: "short" }),
  });
  ok("invalid register returns 400", badRegister.status === 400);

  const email = `plan1test_${Date.now()}@test.local`;
  const reg = await req("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Plan1 Tester",
      email,
      password: "testpass123",
    }),
  });
  storeCookies(reg);
  ok("register", reg.status === 201);
  ok(
    "register splits name",
    reg.body?.firstName === "Plan1" && reg.body?.lastName === "Tester",
  );
  const chefId = reg.body?._id;

  const meRecipes = await req("/recipes/user/me", {
    headers: { Cookie: jar.cookie },
  });
  ok("GET /recipes/user/me empty", meRecipes.status === 200 && meRecipes.body.length === 0);

  const created = await req("/recipes", {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({
      name: "Smoke Test Soup",
      cuisine: "Test",
      difficulty: "Easy",
      prepTimeMinutes: 5,
      cookTimeMinutes: 10,
      servings: 2,
      ingredients: ["water", "salt"],
      instructions: ["Boil", "Serve"],
      image: "",
    }),
  });
  ok("POST /recipes", created.status === 201);
  const recipeId = created.body?._id;

  const meAfter = await req("/recipes/user/me", {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "my recipes lists created",
    meAfter.status === 200 && meAfter.body.some((r) => r._id === recipeId),
  );

  const updated = await req(`/recipes/${recipeId}`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ name: "Smoke Test Soup Updated" }),
  });
  ok("PUT /recipes/:id", updated.status === 200 && updated.body.name.includes("Updated"));

  const bookmark = await req(`/recipes/${recipeId}/bookmark`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
  });
  ok("bookmark", bookmark.status === 200);

  const badChef = await req("/chefs/not-a-valid-id");
  ok("invalid chef id returns 400", badChef.status === 400);

  const missingChef = await req("/chefs/000000000000000000000000");
  ok("missing chef returns 404", missingChef.status === 404);

  const chef = await req(`/chefs/${chefId}`);
  ok(
    "GET /chefs/:id",
    chef.status === 200 &&
      chef.body?._id === chefId &&
      chef.body?.name === "Plan1 Tester" &&
      chef.body?.email === undefined &&
      chef.body?.recipeCount === 1 &&
      chef.body?.bookmarkCount === 1,
  );

  const chefRecipes = await req(`/chefs/${chefId}/recipes`);
  ok(
    "GET /chefs/:id/recipes",
    chefRecipes.status === 200 &&
      chefRecipes.body?.recipes?.some((r) => r._id === recipeId) &&
      (chefRecipes.body?.recipes ?? []).every((r) => r.postedBy?.email === undefined),
  );

  const chefSaved = await req(`/chefs/${chefId}/bookmarks`);
  ok(
    "GET /chefs/:id/bookmarks",
    chefSaved.status === 200 &&
      chefSaved.body?.recipes?.some((r) => r._id === recipeId) &&
      (chefSaved.body?.recipes ?? []).every((r) => r.postedBy?.email === undefined),
  );

  const noAuthRate = await req(`/recipes/${recipeId}/rate`, {
    method: "PUT",
    body: JSON.stringify({ rating: 5 }),
  });
  ok("rate requires auth", noAuthRate.status === 401);

  const rated = await req(`/recipes/${recipeId}/rate`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ rating: 5 }),
  });
  ok(
    "rate recipe",
    rated.status === 200 &&
      rated.body.userRating === 5 &&
      rated.body.ratingCount >= 1,
  );

  const noAuthComment = await req(`/recipes/${recipeId}/comments`, {
    method: "POST",
    body: JSON.stringify({ body: "Looks tasty" }),
  });
  ok("comment requires auth", noAuthComment.status === 401);

  const emptyComments = await req(`/recipes/${recipeId}/comments`);
  ok(
    "GET comments empty",
    emptyComments.status === 200 &&
      Array.isArray(emptyComments.body?.comments) &&
      emptyComments.body.comments.length === 0,
  );

  const postedComment = await req(`/recipes/${recipeId}/comments`, {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ body: "  Made this tonight.  " }),
  });
  ok(
    "POST comment",
    postedComment.status === 201 &&
      postedComment.body?.body === "Made this tonight." &&
      postedComment.body?.user?.email === undefined &&
      postedComment.body?.user?.name,
  );
  const commentId = postedComment.body?._id;

  const listedComments = await req(`/recipes/${recipeId}/comments`);
  ok(
    "GET comments lists post",
    listedComments.status === 200 &&
      listedComments.body?.comments?.some((c) => c._id === commentId) &&
      (listedComments.body?.comments ?? []).every((c) => c.user?.email === undefined),
  );

  const blankComment = await req(`/recipes/${recipeId}/comments`, {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ body: "   " }),
  });
  ok("blank comment rejected", blankComment.status === 400);

  const deletedComment = await req(
    `/recipes/${recipeId}/comments/${commentId}`,
    {
      method: "DELETE",
      headers: { Cookie: jar.cookie },
    },
  );
  ok("DELETE own comment", deletedComment.status === 200);

  const afterDeleteComments = await req(`/recipes/${recipeId}/comments`);
  ok(
    "comment gone after delete",
    afterDeleteComments.status === 200 &&
      !(afterDeleteComments.body?.comments ?? []).some((c) => c._id === commentId),
  );

  const noAuthNotes = await req(`/recipes/${recipeId}/notes`);
  ok("GET notes requires auth", noAuthNotes.status === 401);

  const postedNote = await req(`/recipes/${recipeId}/notes`, {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ body: "  Use less salt.  " }),
  });
  ok(
    "POST note",
    postedNote.status === 201 &&
      postedNote.body?.body === "Use less salt." &&
      postedNote.body?.user === undefined,
  );
  const noteId = postedNote.body?._id;

  const listedNotes = await req(`/recipes/${recipeId}/notes`, {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "GET notes lists own note",
    listedNotes.status === 200 &&
      listedNotes.body?.notes?.some((n) => n._id === noteId),
  );

  const updatedNote = await req(`/recipes/${recipeId}/notes/${noteId}`, {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ body: "Kids liked this." }),
  });
  ok(
    "PUT note",
    updatedNote.status === 200 && updatedNote.body?.body === "Kids liked this.",
  );

  const blankNote = await req(`/recipes/${recipeId}/notes`, {
    method: "POST",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ body: "   " }),
  });
  ok("blank note rejected", blankNote.status === 400);

  const email2 = `plan1notes_${Date.now()}@test.local`;
  const other = await req("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Other Cook",
      email: email2,
      password: "testpass123",
    }),
  });
  const otherCookie = other.headers.get("set-cookie")?.split(";")[0] ?? "";
  ok("second user for notes privacy", other.status === 201 && !!otherCookie);

  const otherNotes = await req(`/recipes/${recipeId}/notes`, {
    headers: { Cookie: otherCookie },
  });
  ok(
    "other user cannot see private notes",
    otherNotes.status === 200 &&
      Array.isArray(otherNotes.body?.notes) &&
      otherNotes.body.notes.length === 0,
  );

  const stealNote = await req(`/recipes/${recipeId}/notes/${noteId}`, {
    method: "DELETE",
    headers: { Cookie: otherCookie },
  });
  ok("cannot delete another user's note", stealNote.status === 404);

  const deletedNote = await req(`/recipes/${recipeId}/notes/${noteId}`, {
    method: "DELETE",
    headers: { Cookie: jar.cookie },
  });
  ok("DELETE own note", deletedNote.status === 200);

  const afterDeleteNotes = await req(`/recipes/${recipeId}/notes`, {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "note gone after delete",
    afterDeleteNotes.status === 200 &&
      !(afterDeleteNotes.body?.notes ?? []).some((n) => n._id === noteId),
  );

  const profile = await req("/auth/profile", {
    headers: { Cookie: jar.cookie },
  });
  ok(
    "profile has bookmark",
    profile.status === 200 &&
      profile.body.bookmarks?.some((b) => b._id === recipeId || b === recipeId),
  );

  const noAuthProfilePut = await req("/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ firstName: "Nope" }),
  });
  ok("PUT /auth/profile requires auth", noAuthProfilePut.status === 401);

  const renamed = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ firstName: "Plan", lastName: "One" }),
  });
  ok(
    "PUT /auth/profile name",
    renamed.status === 200 &&
      renamed.body?.name === "Plan One" &&
      renamed.body?.firstName === "Plan" &&
      renamed.body?.lastName === "One" &&
      renamed.body?.email === email,
  );

  const chefRenamed = await req(`/chefs/${chefId}`);
  ok(
    "public kitchen shows updated name",
    chefRenamed.status === 200 && chefRenamed.body?.name === "Plan One",
  );

  const avatarUrl =
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=60";
  const withAvatar = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ avatar: avatarUrl }),
  });
  ok(
    "PUT /auth/profile avatar",
    withAvatar.status === 200 && withAvatar.body?.avatar === avatarUrl,
  );

  const chefAvatar = await req(`/chefs/${chefId}`);
  ok(
    "public kitchen shows avatar",
    chefAvatar.status === 200 && chefAvatar.body?.avatar === avatarUrl,
  );

  const clearedAvatar = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ avatar: "" }),
  });
  ok(
    "avatar can be removed",
    clearedAvatar.status === 200 && !clearedAvatar.body?.avatar,
  );

  const pwNoCurrent = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({ newPassword: "newpass123" }),
  });
  ok("password change needs current", pwNoCurrent.status === 400);

  const pwWrong = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({
      currentPassword: "wrong-password",
      newPassword: "newpass123",
    }),
  });
  ok("wrong current password rejected", pwWrong.status === 401);

  const pwOk = await req("/auth/profile", {
    method: "PUT",
    headers: { Cookie: jar.cookie },
    body: JSON.stringify({
      currentPassword: "testpass123",
      newPassword: "newpass123",
    }),
  });
  ok("password updated", pwOk.status === 200);

  const loginNew = await req("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "newpass123" }),
  });
  ok("login with new password", loginNew.status === 200);

  const deleted = await req(`/recipes/${recipeId}`, {
    method: "DELETE",
    headers: { Cookie: jar.cookie },
  });
  ok("DELETE /recipes/:id", deleted.status === 200);

  const gone = await req(`/recipes/${recipeId}`);
  ok("recipe gone after delete", gone.status === 404);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});