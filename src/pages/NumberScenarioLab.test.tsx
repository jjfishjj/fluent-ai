import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import NumberScenarioLab from '@/pages/NumberScenarioLab';
import { CODE_WORDS } from '@/lib/number-codebook';

afterEach(cleanup);

function renderLab() {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  return render(
    <MemoryRouter>
      <NumberScenarioLab />
    </MemoryRouter>,
  );
}

describe('NumberScenarioLab recall challenge', () => {
  it('opens only the selected scenario and returns to the scenario list to switch practice', () => {
    renderLab();

    expect(screen.queryByLabelText('目前專注情境')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('我的聯想故事')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /重要親友電話/ }));
    expect(screen.getByLabelText('目前專注情境')).toHaveTextContent('重要親友電話');
    expect(screen.queryByRole('button', { name: /電子鎖／門禁密碼/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('scenario-number')).toHaveTextContent('0912-345-678');
    fireEvent.change(screen.getByLabelText('我的聯想故事'), { target: { value: '第一個情境的故事' } });

    fireEvent.click(screen.getByRole('button', { name: '返回情境列表' }));
    expect(screen.queryByLabelText('目前專注情境')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /電子鎖／門禁密碼/ }));
    expect(screen.getByLabelText('目前專注情境')).toHaveTextContent('電子鎖／門禁密碼');
    expect(screen.getByTestId('scenario-number')).toHaveTextContent('882019');
    expect(screen.getByLabelText('我的聯想故事')).toHaveValue('');
  });

  it('hides the number clues, reports a wrong attempt, then accepts the correct answer', () => {
    renderLab();

    fireEvent.click(screen.getByRole('button', { name: /重要親友電話/ }));
    fireEvent.change(screen.getByLabelText('我的聯想故事'), { target: { value: '菱角殼裂開，嬰兒撞上紳士，接著發生一連串大事。' } });
    fireEvent.click(screen.getByRole('button', { name: '完成我的聯想' }));
    fireEvent.click(screen.getByRole('button', { name: '開始遮住提示反推' }));

    expect(screen.queryByTestId('scenario-number')).not.toBeInTheDocument();
    expect(screen.queryByText('兩碼分鏡')).not.toBeInTheDocument();
    expect(screen.getByText('菱角殼裂開，嬰兒撞上紳士，接著發生一連串大事。')).toBeInTheDocument();

    const answer = screen.getByLabelText('依序輸入反推數字');
    fireEvent.change(answer, { target: { value: '0000000000' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查我的答案' }));
    expect(screen.getByText('還沒完全對上，再回想一次故事順序。')).toBeInTheDocument();

    fireEvent.change(answer, { target: { value: '0912-345-678' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查我的答案' }));
    expect(screen.getByText('答對了！你已從故事成功反推出數字。')).toBeInTheDocument();
  });

  it('accepts the original odd-length custom number after pair-padding', () => {
    renderLab();

    fireEvent.click(screen.getByRole('button', { name: '＋ 自我輸入' }));
    fireEvent.change(screen.getByLabelText('要記憶的東西'), { target: { value: '自訂測試' } });
    fireEvent.change(screen.getByLabelText('數字'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: '自動轉碼並產生故事' }));
    fireEvent.change(screen.getByLabelText('我的聯想故事'), { target: { value: '儀器遇見山。' } });
    fireEvent.click(screen.getByRole('button', { name: '完成我的聯想' }));
    fireEvent.click(screen.getByRole('button', { name: '開始遮住提示反推' }));
    fireEvent.change(screen.getByLabelText('依序輸入反推數字'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: '檢查我的答案' }));

    expect(screen.getByText('答對了！你已從故事成功反推出數字。')).toBeInTheDocument();
  });

  it('uses the current 00–99 codebook images for every preset scenario', () => {
    renderLab();
    const presets = [
      ['電子鎖／門禁密碼', ['88', '20', '19']],
      ['重要親友電話', ['09', '12', '34', '56', '78']],
      ['車牌與車位', ['88', '19', '35', '08']],
      ['證件號碼', ['12', '34', '56', '78', '90', '12']],
      ['信用卡號碼示例（不含安全碼）', ['45', '79', '12', '34', '56', '78', '90', '12']],
      ['銀行／郵局帳戶', ['07', '00', '00', '21', '23', '45', '67', '89']],
      ['歷史事件與法條年代', ['17', '89', '19', '11']],
      ['簡報數據與產品規格', ['40', '90', '85', '20']],
      ['科學常數與地理數據', ['39', '52', '31', '41', '59', '26']],
    ] as const;

    for (const [title, codes] of presets) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(title) }));
      const actualCodes = screen.getAllByTestId('scenario-code').map((node) => node.textContent);
      const actualImages = screen.getAllByTestId('scenario-image').map((node) => node.textContent);
      expect(actualCodes, title).toEqual([...codes]);
      expect(actualImages, title).toEqual(codes.map((code) => CODE_WORDS[Number(code)]));
      fireEvent.click(screen.getByRole('button', { name: '返回情境列表' }));
    }
  });

  it('lets learners focus a 3D beat, change its action, and bring the scene into the story draft', async () => {
    renderLab();
    fireEvent.click(screen.getByRole('button', { name: /重要親友電話/ }));

    fireEvent.click(await screen.findByRole('button', { name: '選取分鏡 02 嬰兒' }));
    expect(await screen.findByText('第 2 幕・嬰兒')).toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: '切換 菱角 到 嬰兒 的動作，目前是推開' }));
    expect(await screen.findByRole('button', { name: '切換 菱角 到 嬰兒 的動作，目前是抱起' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '帶入故事編輯器' }));
    expect((screen.getByLabelText('我的聯想故事') as HTMLTextAreaElement).value).toContain('菱角抱起嬰兒');
  });
});
