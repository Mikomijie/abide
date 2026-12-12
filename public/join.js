// Join: a church pass that fills in as you choose. Accounts are made on the app's own screens (/app).
// Which role is picked lives in the radio buttons; the name is only drawn on the pass, never saved or sent.
(() => {
  const markup = () => `<div class="join view">
    <section class="join-pick" aria-labelledby="join-title">
      <h1 id="join-title" tabindex="-1">Get your <em>pass.</em></h1>
      <div class="join-form">
        <fieldset>
          <legend>I’m joining as</legend>
          <label><input type="radio" name="role" value="student" checked><span><i class="fa-solid fa-user" aria-hidden="true"></i> Member</span></label>
          <label><input type="radio" name="role" value="leader"><span><i class="fa-solid fa-book-open" aria-hidden="true"></i> Facilitator</span></label>
        </fieldset>
        <label class="join-name">First name <small>Optional · preview only</small><input type="text" maxlength="24" autocomplete="off" placeholder="Your name" data-pass-name></label>
        <a class="primary join-student" href="/app/signup/student">Sign up as a member</a>
        <a class="primary join-leader" href="/app/signup/leader">Sign up as a facilitator</a>
        <nav class="join-links" aria-label="Other ways to get started">
          <a href="/app/login"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> Sign in</a>
          <a href="#rooms"><i class="fa-solid fa-compass" aria-hidden="true"></i> Explore as a guest</a>
        </nav>
      </div>
    </section>
    <div class="pass" aria-hidden="true">
      <div class="pass-head"><p class="pass-brand"><img src="/favicon.svg?v=27" alt="" width="29" height="29">abide.</p><span>Church pass</span></div>
      <div class="pass-person">
        <p class="pass-name" data-pass-label>Your name</p>
        <p class="pass-role join-student">Member</p>
        <p class="pass-role join-leader">Facilitator</p>
      </div>
      <img class="pass-art join-student" src="art/bible-sticker.webp" alt="" width="240" height="240">
      <img class="pass-art join-leader" src="art/church-sticker.webp" alt="" width="240" height="240">
    </div>
  </div>`;

  document.addEventListener('input', event => {
    if (!event.target.matches('[data-pass-name]')) return;
    document.querySelector('[data-pass-label]').textContent = event.target.value.trim() || 'Your name';
  });

  window.abideJoin = { markup };
})();
