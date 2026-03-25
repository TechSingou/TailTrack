<template>
    <footer class="bg-blue-500 text-white shadow mt-8 p-4 flex items-center justify-between">
        <div class="flex items-center space-x-2">
            <i class="pi pi-info-circle text-white" style="font-size: 1.2rem"></i>
            <span class="text-sm">© 2025 TailTrack. All rights reserved.</span>
        </div>
        <div class="flex items-center space-x-4 text-sm">
            <RouterLink to="/privacy" class="hover:underline">Privacy</RouterLink>
            <RouterLink to="/terms" class="hover:underline">Terms</RouterLink>
            <RouterLink to="/support" class="hover:underline">Support</RouterLink>
        </div>
    </footer>
</template>
