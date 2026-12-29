import { createHash } from 'node:crypto';

export interface IResetToken {
    token: string;
    expires: Date;
}

export class ResetToken implements IResetToken {
    public token: string;
    public expires: Date;

    constructor(reset?: IResetToken) {
        this.token = (reset) ? reset.token : "";
        this.expires = (reset) ? new Date(reset.expires) : new Date(0);
    }

    /**
     * This function will create a random string used as a token to reset the user's 
     * password when the user had forgotten it.  It will be emailed to the user's
     * email addresses.  The token will be good for 1 hour, so an expiration date/time
     * is also set.
     * @returns A string value for the reset token.
     */
    createResetToken(): string {
        let result = '';
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
        + '0123456789';
        const charLength = characters.length;
        for (let i = 0; i < 16; i++) {
            result += characters.charAt(Math.floor(Math.random() * charLength))
        }
        let now = new Date();
        this.expires = new Date(now.getTime() + 3600000);
        this.token = createHash('sha256').update(result).digest('hex');
        return result;
    }

    /**
     * This function will verify the provided string token in comparison to that recorded
     * in the user's record.  The process also checks to ensure the token isn't expired.
     * @param token A string value for the comparison token.
     * @returns A boolean value to indicate if the token matches and not expired.
     */
    checkResetToken(token: string): boolean {
        const now = new Date();
        const hash = createHash('sha256').update(token).digest('hex');
        if (this.token && this.expires) {
            if (this.token === hash 
                && now.getTime() < this.expires.getTime()) {
                return true;
            } else {
                if (this.expires.getTime() < now.getTime()) {
                throw new Error("Reset Token Expired");
                }
                throw new Error("Reset Token Error");
            }
        }
        return false;
    }

    static fromJson(jsonString?: string): ResetToken | undefined {
        if (jsonString !== undefined && jsonString !== '') {
            const raw = JSON.parse(jsonString);
            if (raw.token !== undefined && raw.expires !== undefined) {
                const token = new ResetToken();
                token.token = raw.token;
                token.expires = new Date(raw.expires);
                return token;
            }
        }
        return undefined;
    }
}