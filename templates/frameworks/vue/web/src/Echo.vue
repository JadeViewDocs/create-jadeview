<script setup{{VUE_LANG}}>
import { ref } from "vue";
import { hasDesktopHost, sendEcho } from "./ipc";

const message = ref("Hello, JadeView!");
const result = ref(hasDesktopHost()
  ? { status: "idle", text: "" }
  : { status: "no-host", text: "Browser preview. Open the JadeView desktop window to use IPC." });
const pending = ref(false);

async function submit() {
  pending.value = true;
  try { result.value = await sendEcho(message.value); }
  finally { pending.value = false; }
}
</script>

<template>
  <form class="echo-card" @submit.prevent="submit">
    <label for="echo-message">Message</label>
    <div class="echo-row">
      <input id="echo-message" v-model="message" maxlength="400" />
      <button type="submit" :disabled="pending">{{ pending ? "Sending…" : "Send echo" }}</button>
    </div>
    <p role="status" class="result" :data-status="result.status">{{ result.text }}</p>
  </form>
</template>
