#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
scratch_dir=""

assert_package_manager() {
  local required_pnpm_version
  local current_pnpm_version

  required_pnpm_version="$(node -p "require('./package.json').packageManager.split('@').at(-1)")"
  current_pnpm_version="$(pnpm --version 2>/dev/null || true)"

  if [[ "${current_pnpm_version}" != "${required_pnpm_version}" ]]; then
    echo "verify requires pnpm ${required_pnpm_version}; current version is ${current_pnpm_version:-unavailable}." >&2
    echo "Run 'corepack enable' and 'corepack prepare pnpm@${required_pnpm_version} --activate', then retry." >&2
    exit 1
  fi
}

cleanup() {
  if [[ -n "${scratch_dir}" && -d "${scratch_dir}" ]]; then
    rm -rf "${scratch_dir}"
  fi
}
trap cleanup EXIT

run_in_scratch() {
  local label="$1"
  shift

  printf '\n[%s]\n' "${label}"
  (
    cd "${scratch_dir}/repo"
    CI=true "$@"
  )
}

capture_status_snapshot() {
  local output_file="$1"

  git status --porcelain=v1 --untracked-files=all | LC_ALL=C sort >"${output_file}"
}

cd "${repo_root}"

node scripts/check-node-runtime.mjs
node scripts/check-dependency-alignment.mjs
assert_package_manager

if [[ "${REQUIRE_POSTGRES_TESTS:-}" == "true" && -z "${ACCOUNT_TEST_DATABASE_URL:-}" ]]; then
  echo 'Missing ACCOUNT_TEST_DATABASE_URL for PostgreSQL integration tests.' >&2
  exit 1
fi

scratch_dir="$(mktemp -d "${TMPDIR:-/tmp}/piar-verify.XXXXXX")"
capture_status_snapshot "${scratch_dir}/before"
node scripts/generated-artifacts.mjs copy "${scratch_dir}/repo"

run_in_scratch "1/9 reproducible install" pnpm install --frozen-lockfile
run_in_scratch "2/9 security baseline" pnpm security:check
run_in_scratch "3/9 build" pnpm build
run_in_scratch "4/9 typecheck" pnpm typecheck
run_in_scratch "5/9 format check" pnpm format:check
run_in_scratch "6/9 test participation policy" pnpm test:policy
run_in_scratch "7/9 tooling script tests" pnpm test:scripts
run_in_scratch "8/9 workspace tests without coverage" pnpm test
run_in_scratch "9/9 lint" pnpm lint


capture_status_snapshot "${scratch_dir}/after"
diff -u "${scratch_dir}/before" "${scratch_dir}/after"
echo 'Verification passed. Git status is unchanged.'
