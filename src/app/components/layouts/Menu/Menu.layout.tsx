'use client';

import { deleteAccountAction, registerAccountAction } from '@/app/actions/accounts/account.actions';
import FlexBox from '@/app/components/elements/FlexBox';
import ListContainer from '@/app/components/elements/ListContainer';
import ListItemInput from '@/app/components/elements/ListItemInput';
import { useAuthProvider } from '@/app/providers/auth/AuthProvider';
import { usePwa } from '@/app/providers/pwa/PwaProvider';
import { floatToMoney } from '@/shared/utils/money-format';
import AccountBalanceIcon from '@mui/icons-material/AccountBalanceOutlined';
import WalletIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import InstallMobileIcon from '@mui/icons-material/InstallMobileOutlined';
import { CircularProgress, IconButton } from '@mui/material';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ListItemAction } from '../../elements';


interface MenuLayoutProps {
  onClose: (path?: string) => void;
}

const MenuLayout: React.FC<MenuLayoutProps> = (props) => {
  const { user, setUserAccounts } = useAuthProvider();
  const { install, canInstall, installInstructions, isInstalled } = usePwa();
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const router = useRouter();

  const handleSelect = (value: string) => {
    props.onClose('/dashboard/' + value);
  };

  if (!user) return null;

  const handleDelete = async (param: { uuid: string }) => {
    setUserAccounts(user.accounts.map(account => ({
      ...account,
      uuid: account.uuid === param.uuid ? '' : account.uuid
    })));
    const res = await deleteAccountAction({ accountUuid: param.uuid });
    if (res?.success) {
      setUserAccounts(user.accounts.filter(account => account.uuid !== res.data.uuid));
    } else {
      alert(res?.error || 'Erro ao deletar conta');
      setUserAccounts(user.accounts);
    }
  };

  const handleAddAccount = async (value: string) => {
    setUserAccounts([...user.accounts, { name: value, uuid: '', balance: 0, id: 0 }]);
    const res = await registerAccountAction({
      accountName: value
    });
    if (res?.success) {
      setUserAccounts([...user.accounts, res.data!]);
    } else {
      setUserAccounts([...user.accounts]);
    }
  };

  return (
    <FlexBox col alignItems='flex-start' justifyContent='space-between'>
      <ListContainer header={`${user.accounts.length} Contas Registradas`} disablePadding>
        {user.accounts.map(account => (
          <ListItem
            divider
            disablePadding
            key={account.uuid + account.name}
            secondaryAction={
              !account.uuid
                ? <CircularProgress size={15} />
                : <IconButton onClick={() => handleDelete(account)} aria-label='delete account'>
                  <DeleteIcon />
                </IconButton>}>
            <ListItemButton onClick={() => handleSelect(account.uuid)} disabled={!account.uuid}>
              <ListItemAvatar>
                <Avatar>
                  <WalletIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText primary={account.name} secondary={`R$ ${floatToMoney(account.balance)}`} />
            </ListItemButton>
          </ListItem>
        ))}
      </ListContainer>
      <ListContainer header='Opções' disablePadding>
        <ListItem>
          <ListItemAvatar>
            <Avatar variant='default'>
              <AccountBalanceIcon />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={`R$ ${floatToMoney(user.accounts.reduce((acc, account) => acc + account.balance, 0))}`}
            secondary='Saldo Total'
          />
        </ListItem>
        {isInstalled === 'none' && (installInstructions || canInstall) && (
          <ListItemAction
            primary='Instalar app'
            icon={<InstallMobileIcon />}
            onClick={() => {
              if (installInstructions) {
                setInstallHelpOpen(true);
              } else {
                install?.();
              }
            }}
            avatarVariant='default'
            disablePadding
          />
        )}
        <ListItemAction
          primary='Logout'
          icon={<ExitToAppIcon />}
          onClick={() => {
            router.push('/login?logout=true');
          }}
          avatarVariant='default'
          disablePadding
        />
        <ListItemInput
          id='add-account'
          placeholder='Adicionar Conta ex: casa, empresa'
          onSubmit={handleAddAccount}
          onError={async () => {
            alert('Nome da conta deve ter mais de 3 caracteres');
          }}
        />
      </ListContainer>
      <Dialog
        open={installHelpOpen}
        onClose={() => setInstallHelpOpen(false)}
        aria-labelledby='install-app-title'
        aria-describedby='install-app-description'
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle id='install-app-title'>Instalar My Wallet</DialogTitle>
        <DialogContent>
          <DialogContentText id='install-app-description'>
            {installInstructions === 'ios'
              ? 'Toque em Compartilhar no navegador e selecione Adicionar à Tela de Início.'
              + 'Se aparecer a opção Abrir como App, deixe-a ativada e toque em Adicionar.'
              : 'No Safari 17 ou superior, no macOS Sonoma ou superior, abra o menu Arquivo e selecione Adicionar ao Dock.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInstallHelpOpen(false)}>Entendi</Button>
        </DialogActions>
      </Dialog>
    </FlexBox>
  );
};

export default MenuLayout;