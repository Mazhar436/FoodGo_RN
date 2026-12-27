import {emailValid,phoneValid,money} from '../src/utils/theme';
test('validates supported Pakistani mobile numbers',()=>{expect(phoneValid('03001234567')).toBe(true);expect(phoneValid('+923001234567')).toBe(true);expect(phoneValid('123')).toBe(false);});
test('validates email',()=>{expect(emailValid('customer@example.com')).toBe(true);expect(emailValid('notemail')).toBe(false);});
test('formats rupees',()=>{expect(money(150)).toBe('Rs. 150');});
