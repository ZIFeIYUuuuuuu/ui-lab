/**
 * Hash a password with PBKDF2-SHA256.
 * Returns `salt$hash` for storage.
 */
export declare function hashPassword(password: string): Promise<string>;
/**
 * 验证密码,自动识别两种格式:
 * 老库 pbkdf2_sha256$... 走兼容路径,本库 <hexSalt>$<hexHash> 走原逻辑。
 */
export declare function verifyPassword(password: string, stored: string): Promise<boolean>;
/**
 * 这个哈希要不要在登录成功后重新哈希回写。
 * 用法(loginUser 里 verify 通过之后):
 *   if (needsRehash(user.passwordHash)) {
 *     await db.user.update({ where: { id: user.id },
 *       data: { passwordHash: await hashPassword(password) } });
 *   }
 * 老格式用户每次登录自动升级,不用强制改密。
 */
export declare function needsRehash(stored: string): boolean;
