(globalThis.TURBOPACK = globalThis.TURBOPACK || []).push(["chunks/ssr/middleware_ts_8a0420._.js", {

"[project]/middleware.ts [middleware] (ecmascript)": (({ r: __turbopack_require__, f: __turbopack_module_context__, i: __turbopack_import__, s: __turbopack_esm__, v: __turbopack_export_value__, n: __turbopack_export_namespace__, c: __turbopack_cache__, M: __turbopack_modules__, l: __turbopack_load__, j: __turbopack_dynamic__, P: __turbopack_resolve_absolute_path__, U: __turbopack_relative_url__, R: __turbopack_resolve_module_id_path__, g: global, __dirname, x: __turbopack_external_require__, y: __turbopack_external_import__, k: __turbopack_refresh__ }) => (() => {
"use strict";

__turbopack_esm__({
    "config": ()=>config,
    "middleware": ()=>middleware
});
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__$3c$module__evaluation$3e$__ = __turbopack_import__("[project]/node_modules/next/dist/esm/api/server.js [middleware] (ecmascript) <module evaluation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_import__("[project]/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware] (ecmascript)");
"__TURBOPACK__ecmascript__hoisting__location__";
;
const AUTH_COOKIE = "avenir_token";
const GUEST_COOKIE = "avenir_guest";
const AUTH_ROUTES = [
    "/auth/login",
    "/auth/signup"
];
const PROTECTED_ROUTES = [
    "/dashboard",
    "/resume",
    "/matching",
    "/skills"
];
const GUEST_ALLOWED_ROUTES = [
    "/",
    "/about"
];
function isPathMatch(pathname, routes) {
    return routes.some((route)=>pathname === route || pathname.startsWith(`${route}/`));
}
function readCookie(request, key) {
    const runtimeCookie = request.cookies.get(key)?.value;
    if (runtimeCookie) return runtimeCookie;
    const rawCookieHeader = request.headers.get("cookie");
    if (!rawCookieHeader) return undefined;
    const match = rawCookieHeader.split(";").map((part)=>part.trim()).find((part)=>part.startsWith(`${key}=`));
    if (!match) return undefined;
    return decodeURIComponent(match.slice(key.length + 1));
}
function middleware(request) {
    const { pathname, search } = request.nextUrl;
    if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const hasAuthToken = Boolean(readCookie(request, AUTH_COOKIE));
    const isGuest = readCookie(request, GUEST_COOKIE) === "1";
    const onAuthPage = isPathMatch(pathname, AUTH_ROUTES);
    const protectedPath = isPathMatch(pathname, PROTECTED_ROUTES);
    if (hasAuthToken && onAuthPage) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(new URL("/dashboard", request.url));
    }
    if (!protectedPath) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    if (hasAuthToken) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    if (isGuest && isPathMatch(pathname, GUEST_ALLOWED_ROUTES)) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(loginUrl);
}
const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico).*)"
    ]
};

})()),
}]);

//# sourceMappingURL=middleware_ts_8a0420._.js.map