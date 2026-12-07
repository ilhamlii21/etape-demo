<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>404 - Halaman Tidak Ditemukan | {{ config('app.name', 'ETAPE Banyumas') }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['"Plus Jakarta Sans"', 'sans-serif'] },
                    animation: {
                        'float-slow': 'float 5s ease-in-out infinite',
                        'float-delayed': 'float 5s ease-in-out 2.5s infinite',
                        'float-fast': 'float 3.5s ease-in-out 1s infinite',
                        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
                        'twinkle': 'twinkle 3.2s ease-in-out infinite',
                        'twinkle-delayed': 'twinkle 4.2s ease-in-out 2s infinite',
                    },
                    keyframes: {
                        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
                        pulseSubtle: { '0%,100%': { opacity: '.25', transform: 'scale(.88)' }, '50%': { opacity: '.85', transform: 'scale(1.08)' } },
                        twinkle: { '0%,100%': { opacity: '.2', transform: 'scale(.8)' }, '50%': { opacity: '.9', transform: 'scale(1.15)' } },
                    }
                }
            }
        }
    </script>
    <style>
        :root {
            --cur: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9InNoYWRvdyIgeD0iLTIwJSIgeT0iLTIwJSIgd2lkdGg9IjE1MCUiIGhlaWdodD0iMTUwJSI+CiAgICAgIDxmZURyb3BTaGFkb3cgZHg9IjEiIGR5PSIxLjUiIHN0ZERldmlhdGlvbj0iMSIgZmxvb2QtY29sb3I9IiMwMDAwMDAiIGZsb29kLW9wYWNpdHk9IjAuNSIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxnIGZpbHRlcj0idXJsKCNzaGFkb3cpIj4KICAgIDxwYXRoIGQ9Ik0yIDIgQzggMSAxOCA0IDIzIDExIEMyNSAxNiAyMyAyMyAxNyAyNSBDMTEgMjQgNSAxOCAzIDkgWiIgZmlsbD0iIzBmNTEzMiIgc3Ryb2tlPSIjMDUyZTE2IiBzdHJva2Utd2lkdGg9IjAuOCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgogICAgPHBhdGggZD0iTTIgMiBDNyAyIDE2IDUgMjAgMTEgQzIyIDE1IDIwIDIxIDE1IDIzIEMxMCAyMiA1IDE3IDMgOCBaIiBmaWxsPSIjMTZhMzRhIi8+CiAgICA8cGF0aCBkPSJNMyAzIEM3IDMgMTMgNiAxNyAxMSBDMTggMTQgMTcgMTggMTMgMTkgQzkgMTggNSAxNCAzIDcgWiIgZmlsbD0iIzIyYzU1ZSIvPgogICAgPHBhdGggZD0iTTMgMyBDNiAzIDEwIDYgMTMgMTAgQzE0IDEyIDEzIDE1IDEwIDE2IEM3IDE1IDQgMTIgMyA2IFoiIGZpbGw9IiM0YWRlODAiIG9wYWNpdHk9IjAuOSIvPgogICAgPHBhdGggZD0iTTE0IDE3IEMxNyAxOCAyMSAyMSAyMyAyNSBDMjEgMjcgMTggMjYgMTUgMjIgQzEzIDIwIDEyIDE4IDE0IDE3IFoiIGZpbGw9IiNkY2ZjZTciIHN0cm9rZT0iIzE2NjUzNCIgc3Ryb2tlLXdpZHRoPSIwLjciLz4KICAgIDxwYXRoIGQ9Ik0xNiAxOSBDMTggMjEgMjAgMjMgMjIgMjUiIHN0cm9rZT0iIzg2ZWZhYyIgc3Ryb2tlLXdpZHRoPSIxLjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogICAgPHBhdGggZD0iTTIwIDIyIEMxNSAxNyA5IDEwIDIgMiIgc3Ryb2tlPSIjZGNmY2U3IiBzdHJva2Utd2lkdGg9IjEuMiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgICA8cGF0aCBkPSJNMTIgMTQgQzE0IDEyIDE3IDEyIDE5IDEzIiBzdHJva2U9IiM4NmVmYWMiIHN0cm9rZS13aWR0aD0iMC44IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICAgIDxwYXRoIGQ9Ik05IDEwIEMxMSA4IDEzIDkgMTUgMTAiIHN0cm9rZT0iIzg2ZWZhYyIgc3Ryb2tlLXdpZHRoPSIwLjgiIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogICAgPHBhdGggZD0iTTYgNyBDOCA2IDkgNyAxMCA4IiBzdHJva2U9IiM4NmVmYWMiIHN0cm9rZS13aWR0aD0iMC44IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICA8L2c+Cjwvc3ZnPg==");
            --cur-p: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDMyIDMyIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9InNoYWRvdyIgeD0iLTIwJSIgeT0iLTIwJSIgd2lkdGg9IjE1MCUiIGhlaWdodD0iMTUwJSI+CiAgICAgIDxmZURyb3BTaGFkb3cgZHg9IjEiIGR5PSIxLjUiIHN0ZERldmlhdGlvbj0iMSIgZmxvb2QtY29sb3I9IiMwMDAwMDAiIGZsb29kLW9wYWNpdHk9IjAuNTUiLz4KICAgIDwvZmlsdGVyPgogIDwvZGVmcz4KICA8ZyBmaWx0ZXI9InVybCgjc2hhZG93UCkiPgogICAgPHBhdGggZD0iTTMgMyBDOSAyIDE5IDUgMjQgMTIgQzI2IDE3IDI0IDI0IDE4IDI2IEMxMiAyNSA2IDE5IDQgMTAgWiIgZmlsbD0iIzBmNTEzMiIgc3Ryb2tlPSIjMDUyZTE2IiBzdHJva2Utd2lkdGg9IjAuOCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgogICAgPHBhdGggZD0iTTMgMyBDOCAzIDE3IDYgMjEgMTIgQzIzIDE2IDIxIDIyIDE2IDI0IEMxMSAyMyA2IDE4IDQgOSBaIiBmaWxsPSIjMTZhMzRhIi8+CiAgICA8cGF0aCBkPSJNNCA0IEM4IDQgMTQgNyAxOCAxMiBDMTkgMTUgMTggMTkgMTQgMjAgQzEwIDE5IDYgMTUgNCA4IFoiIGZpbGw9IiMyMmM1NWUiLz4KICAgIDxwYXRoIGQ9Ik00IDQgQzcgNCAxMSA3IDE0IDExIEMxNSAxMyAxNCAxNiAxMSAxNyBDOCAxNiA1IDEzIDQgNyBaIiBmaWxsPSIjNGFkZTgwIiBvcGFjaXR5PSIwLjk1Ii8+CiAgICA8cGF0aCBkPSJNMTUgMTggQzE4IDE5IDIyIDIyIDI0IDI2IEMyMiAyOCAxOSAyNyAxNiAyMyBDMTQgMjEgMTMgMTkgMTUgMTggWiIgZmlsbD0iI2RjZmNlNyIgc3Ryb2tlPSIjMTY2NTM0IiBzdHJva2Utd2lkdGg9IjAuNyIvPgogICAgPHBhdGggZD0iTTE3IDIwIEMxOSAyMiAyMSAyNCAyMyAyNiIgc3Ryb2tlPSIjODZlZmFjIiBzdHJva2Utd2lkdGg9IjEuMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgICA8cGF0aCBkPSJNMjEgMjMgQzE2IDE4IDEwIDExIDMgMyIgc3Ryb2tlPSIjZGNmY2U3IiBzdHJva2Utd2lkdGg9IjEuMiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgICA8cGF0aCBkPSJNMTMgMTUgQzE1IDEzIDE4IDEzIDIwIDE0IiBzdHJva2U9IiM4NmVmYWMiIHN0cm9rZS13aWR0aD0iMC44IiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KICAgIDxwYXRoIGQ9Ik0xMCAxMSBDMTIgOSAxNCAxMCAxNiAxMSIgc3Ryb2tlPSIjODZlZmFjIiBzdHJva2Utd2lkdGg9IjAuOCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiAgICA8cGF0aCBkPSJNMiAyIEwzLjUgMCBMNSAyIEw3IDMuNSBMNSA1IEwzLjUgNyBMMiA1IEwwIDMuNSBaIiBmaWxsPSIjZmVmMDhhIiBzdHJva2U9IiNjYThhMDQiIHN0cm9rZS13aWR0aD0iMC42Ii8+CiAgICA8Y2lyY2xlIGN4PSI4IiBjeT0iMiIgcj0iMS4yIiBmaWxsPSIjZmZmZmZmIi8+CiAgPC9nPgo8L3N2Zz4=");
        }

        *,
        *::before,
        *::after {
            cursor: var(--cur) 2 2, auto !important;
        }

        a,
        button,
        [role="button"],
        input,
        select,
        textarea,
        a *,
        button *,
        [role="button"] * {
            cursor: var(--cur-p) 2 2, pointer !important;
        }

        .bg-grid {
            background-image: radial-gradient(rgba(34, 197, 94, .08) 1px, transparent 1px);
            background-size: 32px 32px;
        }

        .star::before {
            content: '';
            display: block;
            width: 100%;
            height: 100%;
            clip-path: polygon(50% 0%, 53.1% 46.9%, 100% 50%, 53.1% 53.1%, 50% 100%, 46.9% 53.1%, 0% 50%, 46.9% 46.9%);
            background: currentColor;
        }
    </style>
</head>

<body
    class="text-white font-sans h-screen w-screen overflow-hidden flex items-center justify-center relative bg-[#0e1110]">

    <div class="absolute inset-0 pointer-events-none overflow-hidden" id="bg">
        <div class="absolute inset-0 bg-grid opacity-60"></div>
        <div
            class="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-emerald-500/10 rounded-full blur-[140px]">
        </div>
        <div class="absolute top-1/4 right-1/4 w-[350px] h-[350px] bg-emerald-600/5 rounded-full blur-[120px]"></div>
    </div>

    <main
        class="relative z-10 w-full max-w-6xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-14 lg:gap-20">

        <section class="w-full md:w-1/2 flex items-center justify-center">
            <div
                class="w-full max-w-[340px] sm:max-w-[400px] md:max-w-[450px] lg:max-w-[490px] hover:scale-[1.02] transition-transform duration-500">
                <svg class="w-full h-auto drop-shadow-2xl" viewBox="0 0 380 320" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <g id="screw-l"><circle r="2.2" fill="#334155"/><circle r=".8" fill="#94a3b8" transform="translate(-.5,-.5)"/></g>
      <g id="screw-r"><circle r="2.2" fill="#1e293b"/><circle r=".8" fill="#64748b" transform="translate(-.5,-.5)"/></g>
      <linearGradient id="crate-shadow-left" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#140a04"/>
        <stop offset="100%" stop-color="#2a170b"/>
      </linearGradient>
      <linearGradient id="crate-shadow-right" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d0602"/>
        <stop offset="100%" stop-color="#1c1007"/>
      </linearGradient>
    </defs>

    <!-- Ground Shadows -->
    <ellipse cx="190" cy="285" rx="140" ry="22" fill="#000" opacity=".55"/>
    <ellipse cx="185" cy="286" rx="105" ry="14" fill="#031007" opacity=".75"/>

    <!-- 1. BACK CORNER POSTS -->
    <polygon points="60,140 72,137 72,228 60,232" fill="#5c3614"/>
    <polygon points="324,137 335,140 335,232 324,228" fill="#422209"/>
    <polygon points="193,101 199,101 199,185 193,185" fill="#3b200b"/>

    <!-- 2. INTERIOR BACK WALLS -->
    <polygon points="62,142 196,102 196,180 62,220" fill="url(#crate-shadow-left)"/>
    <polygon points="196,102 334,142 334,220 196,180" fill="url(#crate-shadow-right)"/>

    <line x1="62" y1="168" x2="196" y2="128" stroke="#3d2210" stroke-width="1.8" opacity=".7"/>
    <line x1="62" y1="194" x2="196" y2="154" stroke="#3d2210" stroke-width="1.8" opacity=".7"/>
    <line x1="196" y1="128" x2="334" y2="168" stroke="#2b170a" stroke-width="1.8" opacity=".7"/>
    <line x1="196" y1="154" x2="334" y2="194" stroke="#2b170a" stroke-width="1.8" opacity=".7"/>

    <!-- 3. BACK TOP RIMS -->
    <polygon points="60,140 196,100 196,105 60,145" fill="#9e642d"/>
    <polygon points="60,140 196,100 196,102 60,142" fill="#c48a4c" opacity=".8"/>
    <polygon points="196,100 335,140 335,145 196,105" fill="#7a4a1c"/>
    <polygon points="196,100 335,140 335,142 196,102" fill="#9e642d" opacity=".75"/>

    <!-- 4. FRESH HARVEST PRODUCE INSIDE CRATE -->
    <g id="produce">
      <path d="M130 135C118 105 132 80 152 75c14 9 16 33 10 60z" fill="#15803d"/>
      <path d="M140 132C132 98 150 72 168 68c14 10 12 38 6 64z" fill="#22c55e"/>
      <path d="M155 130C150 102 165 84 182 80c12 10 8 34 0 50z" fill="#4ade80" opacity=".95"/>
      <path d="M152 75Q157 100 154 125M168 70Q170 96 168 122" stroke="#86efac" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M124 132C115 118 122 104 134 100c6 8 4 22-2 34z" fill="#166534"/>
      
      <!-- Aubergine / Eggplant -->
      <g transform="translate(258,118) rotate(22)">
        <path d="M-12 24C-22 8-12-18 2-22c14 4 22 30 14 48C8 34-6 34-12 24z" fill="#4c1d95"/>
        <path d="M-8 20C-16 6-8-14 2-18c10 4 16 24 10 40C6 28-4 28-8 20z" fill="#6b21a8" opacity=".95"/>
        <ellipse cx="3" cy="0" rx="4" ry="11" fill="#a855f7" opacity=".35"/>
        <path d="M2-22Q4-32 9-35" stroke="#15803d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M-6-18L1-24 7-18 4-14 0-19-3-14z" fill="#22c55e"/>
      </g>
      
      <!-- Crunchy Carrots -->
      <g transform="translate(192,118) rotate(-16)">
        <path d="M-3-22Q-12-38-18-42Q-10-30-3-24M0-24Q2-44 8-46Q5-32 1-23M2-23Q10-36 17-38Q10-26 4-22M-1-25Q-6-46-4-50Q-2-36 0-25" fill="#4ade80"/>
        <path d="M-10 28L-4-20Q0-24 6-20L11 28Q1 35-10 28z" fill="#ea580c"/>
        <path d="M-8 25L-3-18Q0-22 5-18L9 25Q1 31-8 25z" fill="#f97316"/>
        <path d="M-4-6Q1-5 5-7M-5 6Q0 8 4 6M-4 17Q0 19 4 17" stroke="#c2410c" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      </g>
      <g transform="translate(172,134) rotate(-34)">
        <path d="M-7 20L-3-14Q0-18 4-14L7 20Q0 25-7 20z" fill="#ea580c"/>
        <path d="M-5 18L-2-12Q0-15 3-12L5 18Q0 22-5 18z" fill="#fb923c"/>
      </g>
      
      <!-- Ripe Tomatoes -->
      <g transform="translate(224,138)">
        <ellipse cx="0" cy="5" rx="20" ry="18" fill="#b91c1c"/>
        <circle cx="-4" cy="1" r="16" fill="#dc2626"/>
        <ellipse cx="-6" cy="-3" rx="6" ry="3.8" fill="#fca5a5" opacity=".65"/>
        <path d="M0-15Q3-22-1-26" stroke="#166534" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M0-13L-5-18-1-14-6-10-1-12 0-6 2-12 7-10 2-14 6-18z" fill="#15803d"/>
        <circle cx="0" cy="-11" r="2" fill="#22c55e"/>
      </g>
      <g transform="translate(254,150)">
        <ellipse cx="0" cy="3" rx="14" ry="13" fill="#b91c1c"/>
        <circle cx="-2" cy="1" r="12" fill="#ef4444"/>
        <ellipse cx="-4" cy="-2" rx="4" ry="2.5" fill="#fca5a5" opacity=".6"/>
        <path d="M-1-9L-4-13-1-10-4-7 0-9 3-7 1-10 4-13z" fill="#16a34a"/>
      </g>
      
      <!-- Green Chili Pepper -->
      <g transform="translate(202,142) rotate(38)">
        <path d="M-4 18Q-1 0 2-18Q5-22 6-19Q5 2 0 19z" fill="#16a34a"/>
        <path d="M-3 17Q0 0 3-16" stroke="#4ade80" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <path d="M5-20Q7-25 9-26" stroke="#15803d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </g>
    </g>

    <!-- 5. FRONT CENTER PILLAR POST -->
    <polygon points="196,180 210,185 210,277 196,272" fill="#8c5725"/>
    <polygon points="182,185 196,180 196,272 182,277" fill="#c4955c"/>

    <!-- 6. LEFT FACING FRONT SLATS -->
    <g id="ls1">
      <polygon points="60,143 182,183 182,207 60,167" fill="#c4955c"/>
      <polygon points="60,143 182,183 182,186 60,146" fill="#e5bc88" opacity=".75"/>
      <polygon points="60,165 182,205 182,207 60,167" fill="#8c5725" opacity=".7"/>
      <path d="M80,154Q125,168 165,182" stroke="#b07e44" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>
    <polygon points="61,168 181,208 181,213 61,173" fill="#1c0f06" opacity=".85"/>
    <g id="ls2">
      <polygon points="60,174 182,214 182,238 60,198" fill="#b8864d"/>
      <polygon points="60,174 182,214 182,217 60,177" fill="#dcaf76" opacity=".75"/>
      <polygon points="60,236 182,276 182,238 60,198" fill="#7b4a1e" opacity=".3"/>
      <path d="M78,187Q125,202 165,216" stroke="#a37036" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>
    <polygon points="61,239 181,279 181,244 61,204" fill="#1c0f06" opacity=".85"/>
    <g id="ls3">
      <polygon points="60,205 182,245 182,269 60,229" fill="#aa783f"/>
      <polygon points="60,205 182,245 182,208 60,168" fill="#cfa067" opacity=".2"/>
      <polygon points="60,227 182,267 182,269 60,229" fill="#623712" opacity=".9"/>
      <path d="M82,219Q125,233 165,247" stroke="#915e26" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>

    <!-- 7. RIGHT FACING FRONT SLATS -->
    <g id="rs1">
      <polygon points="196,183 335,143 335,167 196,207" fill="#9e6e37"/>
      <polygon points="196,183 335,143 335,146 196,186" fill="#bd894d" opacity=".75"/>
      <polygon points="196,205 335,165 335,167 196,207" fill="#6d4117" opacity=".8"/>
      <path d="M215,183Q265,168 315,154" stroke="#805224" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>
    <polygon points="197,208 334,168 334,173 197,213" fill="#140a04" opacity=".9"/>
    <g id="rs2">
      <polygon points="196,214 335,174 335,198 196,238" fill="#8c5e2d"/>
      <polygon points="196,214 335,174 335,177 196,217" fill="#a8743d" opacity=".75"/>
      <polygon points="196,236 335,196 335,198 196,238" fill="#5e3611" opacity=".8"/>
      <path d="M215,214Q265,199 315,185" stroke="#70451a" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>
    <polygon points="197,239 334,199 334,204 197,244" fill="#140a04" opacity=".9"/>
    <g id="rs3">
      <polygon points="196,245 335,205 335,229 196,269" fill="#7a4f21"/>
      <polygon points="196,245 335,205 335,248 196,248" fill="#96622d" opacity=".4"/>
      <polygon points="196,267 335,227 335,229 196,269" fill="#4d290a" opacity=".95"/>
      <path d="M215,245Q265,230 315,216" stroke="#5f3711" stroke-width="1.2" fill="none" opacity=".45"/>
    </g>

    <!-- 8. FRONT CORNER OVERLAYS -->
    <polygon points="181,178 195,173 195,272 181,277" fill="#dfb278"/>
    <polygon points="195,173 209,178 209,277 195,272" fill="#8c5725"/>
    <polygon points="58,138 68,135 68,233 58,236" fill="#c4955c"/>
    <polygon points="327,135 337,138 337,233 327,230" fill="#6d4117"/>

    <!-- 9. SCREWS & RIVETS -->
    <use href="#screw-l" transform="translate(188,195)"/>
    <use href="#screw-l" transform="translate(188,226)"/>
    <use href="#screw-l" transform="translate(188,257)"/>
    <use href="#screw-r" transform="translate(202,195)"/>
    <use href="#screw-r" transform="translate(202,226)"/>
    <use href="#screw-r" transform="translate(202,257)"/>
    <circle cx="63" cy="153" r="1.8" fill="#334155"/>
    <circle cx="63" cy="184" r="1.8" fill="#334155"/>
    <circle cx="63" cy="215" r="1.8" fill="#334155"/>
    <circle cx="332" cy="153" r="1.8" fill="#1e293b"/>
    <circle cx="332" cy="184" r="1.8" fill="#1e293b"/>
    <circle cx="332" cy="215" r="1.8" fill="#1e293b"/>
  </svg>
            </div>
        </section>

        <section class="w-full md:w-1/2 flex flex-col items-center md:items-start text-center md:text-left z-20">
            <h1
                class="text-7xl sm:text-8xl lg:text-9xl font-extrabold tracking-tight text-white hover:text-[#22c55e] hover:drop-shadow-[0_0_35px_rgba(34,197,94,0.4)] transition-all duration-300 leading-none drop-shadow-md select-none cursor-default">
                404</h1>
            <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-3 mb-3 tracking-tight">Halaman Tidak
                Ditemukan</h2>
            <p class="text-slate-400 text-sm sm:text-base max-w-md leading-relaxed mb-8">Data atau tautan yang Anda cari
                tidak tersedia, yuk balik lagi ke dashboard etapebanyumas.id.</p>
            
            <!-- Link Dinamis Laravel Blade -->
            <a href="{{ url('/') }}" role="button" aria-label="Kembali ke Beranda"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-[#0a1b0f] bg-[#22c55e] hover:bg-[#16a34a] active:scale-[0.98] transition-all duration-200 shadow-md shadow-emerald-950/40">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M3 9.75L12 3l9 6.75V20.25a.75.75 0 01-.75.75H15v-6h-6v6H3.75a.75.75 0 01-.75-.75V9.75z" />
                </svg>
                Kembali ke Beranda
            </a>
        </section>

    </main>

    <script>
        const bg = document.getElementById('bg');
        const add = (cls) => { const d = document.createElement('div'); d.className = cls; bg.appendChild(d); };

        // Stars: [pos, size, animation, color]
        [
            ['top-[8%] left-[7%]', 'w-4 h-4', 'animate-twinkle', 'text-emerald-300/35'],
            ['top-[18%] left-[12%]', 'w-7 h-7', 'animate-float-slow', 'text-emerald-400/40'],
            ['top-[10%] left-[25%]', 'w-5 h-5', 'animate-float-delayed', 'text-emerald-400/25'],
            ['top-[26%] left-[18%]', 'w-3 h-3', 'animate-twinkle-delayed', 'text-emerald-300/30'],
            ['top-[36%] left-[5%]', 'w-5 h-5', 'animate-float-delayed', 'text-emerald-400/30'],
            ['top-[54%] left-[10%]', 'w-6 h-6', 'animate-twinkle-delayed', 'text-emerald-300/35'],
            ['top-[72%] left-[6%]', 'w-4 h-4', 'animate-pulse-subtle', 'text-emerald-500/35'],
            ['top-[22%] left-[40%]', 'w-3 h-3', 'animate-twinkle', 'text-emerald-300/40'],
            ['top-[6%] left-[45%]', 'w-5 h-5', 'animate-float-slow', 'text-emerald-400/30'],
            ['top-[12%] left-[54%]', 'w-4 h-4', 'animate-twinkle', 'text-emerald-300/30'],
            ['top-[30%] left-[40%]', 'w-4 h-4', 'animate-float-fast', 'text-emerald-400/25'],
            ['top-[15%] right-[20%]', 'w-6 h-6', 'animate-pulse-subtle', 'text-emerald-400/35'],
            ['top-[10%] right-[10%]', 'w-5 h-5', 'animate-twinkle', 'text-emerald-400/35'],
            ['top-[24%] right-[5%]', 'w-7 h-7', 'animate-float-slow', 'text-emerald-400/30'],
            ['top-[40%] right-[12%]', 'w-4 h-4', 'animate-twinkle-delayed', 'text-amber-300/30'],
            ['top-[54%] right-[6%]', 'w-5 h-5', 'animate-float-delayed', 'text-emerald-400/35'],
            ['top-[28%] right-[20%]', 'w-5 h-5', 'animate-float-slow', 'text-emerald-300/30'],
            ['top-[16%] right-[10%]', 'w-6 h-6', 'animate-twinkle', 'text-emerald-400/40'],
            ['top-[8%] right-[25%]', 'w-4 h-4', 'animate-pulse-subtle', 'text-emerald-500/30'],
            ['bottom-[18%] left-[14%]', 'w-6 h-6', 'animate-float-slow', 'text-emerald-400/40'],
            ['bottom-[8%] left-[22%]', 'w-4 h-4', 'animate-twinkle', 'text-amber-300/30'],
            ['bottom-[24%] left-[34%]', 'w-4 h-4', 'animate-float-fast', 'text-emerald-400/30'],
            ['bottom-[12%] left-[44%]', 'w-5 h-5', 'animate-twinkle-delayed', 'text-emerald-400/25'],
            ['bottom-[6%] left-[52%]', 'w-4 h-4', 'animate-twinkle', 'text-emerald-400/30'],
            ['bottom-[18%] right-[36%]', 'w-3 h-3', 'animate-float-delayed', 'text-emerald-400/25'],
        ].forEach(([pos, sz, anim, color]) => add(`absolute star ${pos} ${sz} ${anim} ${color}`));

        // Glow dots
        [
            ['top-[28%] left-[45%]', 'w-2.5 h-2.5', 'bg-emerald-400/30 blur-sm'],
            ['bottom-[22%] left-[18%]', 'w-3 h-3', 'bg-emerald-500/20 blur-sm'],
            ['top-[70%] right-[35%]', 'w-2 h-2', 'bg-slate-400/30'],
            ['top-[16%] left-[18%]', 'w-1.5 h-1.5', 'bg-emerald-400/40'],
            ['bottom-[36%] right-[16%]', 'w-2 h-2', 'bg-emerald-400/25'],
            ['top-[48%] left-[22%]', 'w-1.5 h-1.5', 'bg-emerald-300/30'],
        ].forEach(([pos, sz, c]) => add(`absolute rounded-full ${pos} ${sz} ${c}`));
    </script>
</body>

</html>
