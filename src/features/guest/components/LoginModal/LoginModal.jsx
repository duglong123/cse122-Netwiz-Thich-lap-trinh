import { useState } from 'react';
import { GraduationCap, Shield, ShieldAlert, User, UserPlus } from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Button } from '../../../../components/ui/Button/Button';
import { Input } from '../../../../components/ui/FormControls/FormControls';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Tabs } from '../../../../components/ui/Tabs/Tabs';
import styles from './LoginModal.module.css';

export const LoginModal = () => {
  const { state, loginModalOpen, setLoginModalOpen, loginAs, registerDemoStudent } = useApp();
  const [tab, setTab] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');

  const handleRegister = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFormError('Vui lòng nhập đầy đủ họ tên và email sinh viên.');
      return;
    }
    setFormError('');
    registerDemoStudent(name, email);
    setName('');
    setEmail('');
  };

  return (
    <Modal
      open={loginModalOpen}
      onClose={() => setLoginModalOpen(false)}
      title="Gia nhập Học viện NetWiz // V3"
      description="Chọn tài khoản Demo theo vai trò để trải nghiệm đầy đủ nhiệm vụ và trận Boss."
      size="lg"
    >
      <div className={styles.root}>
        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t)}
          tabs={[
            { id: 'login', label: 'Đăng nhập nhanh' },
            { id: 'register', label: 'Đăng ký Tân binh' },
          ]}
        />

        {tab === 'login' ? (
          <div className={styles.loginList}>
            <button
              type="button"
              onClick={() => loginAs('student', state.demoStudent.id)}
              className={`${styles.roleCard} ${styles.roleCardStudent}`}
            >
              <div className={styles.roleCardLeft}>
                <div className={`${styles.avatarBox} ${styles.avatarStudent}`}>
                  <User className={styles.iconMd} />
                </div>
                <div>
                  <div className={styles.roleTitle}>
                    Sinh viên · {state.demoStudent.name}
                  </div>
                  <div className={styles.roleSubtitle}>
                    Hero {state.hero.name} (Lv.{state.hero.level}) · Inspector + Boss Arena
                  </div>
                </div>
              </div>
              <span className={styles.ctaStudent}>Vào trận →</span>
            </button>

            <div className={styles.lecturerGrid}>
              {state.lecturers.map((lec) => (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => loginAs('lecturer', lec.id)}
                  className={styles.lecturerCard}
                >
                  <div className={styles.lecturerCodeRow}>
                    <GraduationCap className={styles.iconSm} />
                    <span>{lec.code}</span>
                  </div>
                  <div className={styles.lecturerName}>{lec.name}</div>
                  <div className={styles.lecturerTitle}>{lec.title}</div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => loginAs('admin', state.demoAdmin.id)}
              className={`${styles.roleCard} ${styles.roleCardAdmin}`}
            >
              <div className={styles.roleCardLeft}>
                <div className={`${styles.avatarBox} ${styles.avatarAdmin}`}>
                  <ShieldAlert className={styles.iconMd} />
                </div>
                <div>
                  <div className={styles.roleTitle}>
                    Quản trị viên · {state.demoAdmin.name}
                  </div>
                  <div className={styles.roleSubtitle}>
                    Kiểm duyệt chỉ đọc, gửi cảnh báo, khóa & mở khóa nội dung
                  </div>
                </div>
              </div>
              <span className={styles.ctaAdmin}>Giám sát →</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleRegister} className={styles.registerForm}>
            <Input label="Họ và tên tân binh" placeholder="Nguyễn Văn A" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email học tập" type="email" placeholder="a.nv@netwiz.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} error={formError} />
            <div className={styles.registerNotice}>
              <Shield className={styles.iconSm} />
              <span>Tài khoản được cấp sẵn nhân vật <strong>Aegis-01</strong> để học & chiến đấu ngay.</span>
            </div>
            <div className={styles.formActions}>
              <Button variant="ghost" onClick={() => setLoginModalOpen(false)}>Hủy</Button>
              <Button type="submit" leftIcon={<UserPlus className={styles.iconSm} />}>Đăng ký & Vào học</Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
