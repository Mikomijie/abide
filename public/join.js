// Join: a church pass that fills in as you choose. Accounts are made on the app's own screens (/app).
// Which role is picked lives in the radio buttons; the name is only drawn on the pass, never saved or sent.
(() => {
  const markup = () => `<div class="join view">
    <section class="join-pick">
      <h1 tabindex="-1">Get your <em>pass.</em></h1>
      <fieldset>
        <legend>I’m joining as</legend>
        <label><input type="radio" name="role" value="student" checked><span>A member</span></label>
        <label><input type="radio" name="role" value="leader"><span>A facilitator</span></label>
      </fieldset>
      <label class="join-name">First name, for your pass<input type="text" maxlength="24" autocomplete="off" data-pass-name></label>
      <a class="primary join-student" href="/app/signup/student">Sign up as a member</a>
      <a class="primary join-leader" href="/app/signup/leader">Sign up as a facilitator</a>
      <p>Been here before? <a href="/app/login">Sign in</a></p>
      <p><a href="#home">Just look around first</a></p>
    </section>
    <div class="pass" aria-hidden="true">
      <p class="pass-brand">abide.</p>
      <img class="join-student" src="art/chameleon-sticker.webp" alt="" width="240" height="240">
      <img class="join-leader" src="art/church-sticker.webp" alt="" width="240" height="240">
      <p class="pass-name" data-pass-label>Your name</p>
      <p class="pass-role join-student">Member</p>
      <p class="pass-role join-leader">Facilitator</p>
    </div>
  </div>`;

  document.addEventListener('input', event => {
    if (!event.target.matches('[data-pass-name]')) return;
    document.querySelector('[data-pass-label]').textContent = event.target.value.trim() || 'Your name';
  });

  window.abideJoin = { markup };
})();
