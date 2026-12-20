export const PERMISSIONS = [
  {
    groupName: 'مدیریت کاربران',
    permissions: [
      { key: 'users:create', title: 'ایجاد کاربر' },
      { key: 'users:list', title: 'لیست کاربران' },
      { key: 'users:update', title: 'ویرایش کاربر' },
      { key: 'users:delete', title: 'حذف کاربر' },
      { key: 'users:view', title: 'مشاهده کاربر' },
    ],
  },
  {
    groupName: 'مدیریت پروفایل کاربران',
    permissions: [
      { key: 'users:view-profile', title: 'مشاهده پروفایل کاربر' },
      { key: 'users:update-profile', title: 'ویرایش پروفایل کاربر' },
      { key: 'users:delete-profile', title: 'حذف پروفایل کاربر' },
    ],
  },
] as const;
