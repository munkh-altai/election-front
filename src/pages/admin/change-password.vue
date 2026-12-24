<template>
  <div class="pwd">
    <Head>
      <Title>Нууц үг солих</Title>
    </Head>
    <a-card class="pwd__card" title="Нууц үг солих">
      <a-form ref="formRef" layout="vertical" :model="form" :rules="rules" @finish="submit">
        <a-alert v-if="error" class="pwd__error" type="error" :message="error" show-icon />
        <a-form-item label="Одоогийн нууц үг" name="current">
          <a-input-password v-model:value="form.current" autocomplete="current-password" />
        </a-form-item>
        <a-form-item label="Шинэ нууц үг" name="next" extra="Хамгийн багадаа 10 тэмдэгт">
          <a-input-password v-model:value="form.next" autocomplete="new-password" />
        </a-form-item>
        <a-form-item label="Шинэ нууц үгээ давтах" name="repeat">
          <a-input-password v-model:value="form.repeat" autocomplete="new-password" />
        </a-form-item>
        <div class="pwd__actions">
          <a-button @click="navigateTo('/admin')">Болих</a-button>
          <a-button type="primary" html-type="submit" :loading="saving">Хадгалах</a-button>
        </div>
      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { message } from 'ant-design-vue';
import axios from '~/plugins/core/axios';

definePageMeta({ layout: 'form' });

const formRef = ref(null);
const form = reactive({ current: '', next: '', repeat: '' });
const saving = ref(false);
const error = ref('');

const rules = {
  current: [{ required: true, message: 'Одоогийн нууц үгээ оруулна уу' }],
  next: [
    { required: true, message: 'Шинэ нууц үгээ оруулна уу' },
    { min: 10, message: 'Нууц үг хамгийн багадаа 10 тэмдэгт байна' },
  ],
  repeat: [
    { required: true, message: 'Шинэ нууц үгээ давтан оруулна уу' },
    {
      validator: (_, value) => (!value || value === form.next
        ? Promise.resolve()
        : Promise.reject(new Error('Нууц үг таарахгүй байна'))),
    },
  ],
};

async function submit() {
  if (saving.value) return;
  saving.value = true;
  error.value = '';
  try {
    await axios.post('/api/me/password', { current_password: form.current, new_password: form.next });
    message.success('Нууц үг амжилттай солигдлоо');
    formRef.value?.resetFields();
    await navigateTo('/admin');
  } catch (e) {
    if (e?.response?.status === 401) {
      error.value = 'Нэвтрэх хугацаа дууссан байна. Дахин нэвтэрнэ үү.';
    } else {
      error.value = e?.response?.data?.error || 'Нууц үг солиж чадсангүй. Дахин оролдоно уу.';
    }
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.pwd { min-height: 100vh; min-height: 100dvh; display: flex; justify-content: center; align-items: flex-start; padding: 48px 12px; background: #f5f5f5; }
.pwd__card { width: 100%; max-width: 400px; }
.pwd__error { margin-bottom: 16px; }
.pwd__actions { display: flex; justify-content: flex-end; gap: 8px; }
</style>
