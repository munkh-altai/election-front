<template>
  <a-dropdown :trigger="['click']" placement="bottomRight">
    <a-button type="text" class="user-menu" aria-label="Хэрэглэгчийн цэс">
      <UserOutlined />
      <span class="user-menu__name">{{ name }}</span>
    </a-button>
    <template #overlay>
      <a-menu @click="onClick">
        <a-menu-item-group :title="name">
          <a-menu-item key="password"><KeyOutlined /> Нууц үг солих</a-menu-item>
          <a-menu-item key="logout" danger><LogoutOutlined /> Гарах</a-menu-item>
        </a-menu-item-group>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup>
import { Modal } from 'ant-design-vue';
import { UserOutlined, KeyOutlined, LogoutOutlined } from '@ant-design/icons-vue';
import ls from '~/utils/Storage';
import { USER_INFO } from '~/store/mutation-types';
import { userLogout } from '~/service/service';
import { clearUserInfo } from '~/utils/util';

const user = ls.get(USER_INFO);
const name = user?.first_name || user?.login || 'Хэрэглэгч';

async function logout() {
  try {
    await userLogout();
  } catch (e) {
    console.error('Logout failed:', e);
  }
  clearUserInfo();
  // Бүтэн reload: axios token болон store дахь өгөгдлийг цэвэрлэнэ.
  window.location.replace('/auth/login');
}

function onClick({ key }) {
  if (key === 'password') {
    navigateTo('/admin/change-password');
  } else if (key === 'logout') {
    Modal.confirm({
      title: 'Гарах',
      content: 'Та системээс гарахдаа итгэлтэй байна уу?',
      okText: 'Гарах',
      cancelText: 'Болих',
      onOk: logout,
    });
  }
}
</script>

<style scoped>
.user-menu { display: inline-flex; align-items: center; gap: 6px; padding: 0 8px; }
.user-menu__name { max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 767px) { .user-menu__name { display: none; } }
</style>
