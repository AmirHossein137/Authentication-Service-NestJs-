export const PERMISSIONS = [
  {
    groupName: 'مدیریت کاربران',
    permissions: [
      { key: 'users:create', title: 'ایجاد کاربر' },
      { key: 'users:list', title: 'لیست کاربران' },
      { key: 'users:view', title: 'مشاهده کاربر' },
      { key: 'users:update', title: 'ویرایش کاربر' },
      { key: 'users:delete', title: 'حذف کاربر' },
    ],
  },
  {
    groupName: 'مدیریت نقش کاربران',
    permissions: [
      { key: 'user-roles:assign', title: 'اعطای نقش به کاربر' },
      { key: 'user-roles:update', title: 'بروزرسانی نقش کاربر' },
      { key: 'user-roles:remove', title: 'گرفتن نقش از کاربر' },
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
  {
    groupName: 'مدیریت نقش‌ها',
    permissions: [
      { key: 'roles:create', title: 'ایجاد نقش' },
      { key: 'roles:list', title: 'لیست نقش‌ها' },
      { key: 'roles:view', title: 'مشاهده نقش' },
      { key: 'roles:update', title: 'ویرایش نقش' },
      { key: 'roles:delete', title: 'حذف نقش' },
      { key: 'roles:list-permissions', title: 'لیست مجوزهای نقش' },
      { key: 'roles:assign-permission', title: 'اعطای مجوز به نقش' },
      { key: 'roles:assign-permissions', title: 'اعطای چند مجوز به نقش' },
    ],
  },
  {
    groupName: 'مدیریت مجوزها',
    permissions: [
      { key: 'permissions:list', title: 'لیست مجوزها' },
      { key: 'permissions:view', title: 'مشاهده مجوز' },
    ],
  },
  {
    groupName: 'مدیریت مجوز کاربران',
    permissions: [
      { key: 'user-permissions:assign', title: 'اعطای مجوز به کاربر' },
      {
        key: 'user-permissions:assign-bulk',
        title: 'اعطای چند مجوز به کاربر',
      },
      { key: 'user-permissions:list', title: 'لیست مجوزهای کاربر' },
    ],
  },
] as const;
