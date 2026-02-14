import React from 'react';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import '@testing-library/jest-dom';
import { MemoryRouter } from "react-router-dom";
import axios from 'axios';
jest.mock('axios');

import { ChatProvider } from '../context/ChatContext';
import { AuthProvider } from '../context/AuthContext';
import Login from './../pages/auth/Login';
import Signup from './../pages/auth/Signup';
import UserDashboard from './../pages/user/UserDashboard';
import ChatWindow from '../components/Chatbot/ChatWindow';
import ChatInput from '../components/Chatbot/ChatInput';
import ChatMessage from '../components/Chatbot/ChatMessage';
import UserProfile from './../pages/user/UserProfile';
import AdminSettings from './../pages/admin/Settings';

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

// ----------------- Login Component -----------------
describe('Login Component', () => {
  const renderLogin = () => 
    render(
      <AuthProvider>
        <MemoryRouter>
          <Login onLogin={jest.fn()} />
        </MemoryRouter>
      </AuthProvider>
    );

  afterEach(() => jest.clearAllMocks());

  test('Frontend_Login_renders_login_heading', () => {
    renderLogin();
    expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
  });
});

// ----------------- Signup Component -----------------
describe('Signup Component', () => {
  const renderSignup = () => 
  render(
    <Router>
        <Signup />
      </Router>
    );
    
    afterEach(() => jest.clearAllMocks());

    beforeEach(() => {
      jest.clearAllMocks();
    });
    
  test('Frontend_Signup_renders_signup_heading', () => {
    renderSignup();
    expect(screen.getByText(/Create Account/i)).toBeInTheDocument();
  });
  
});

// ----------------- UserDashboard & ChatWindow -----------------
describe('UserDashboard Component', () => {
  test('Frontend_UserDashboard_renders_chat_heading', () => {
    render(
      <ChatProvider>
        <UserDashboard />
      </ChatProvider>
    );
    expect(screen.getByText(/FreshersMate - Ask your questions/i)).toBeInTheDocument();
  });
});

test('Frontend_ChatWindow_renders_initial_bot_message', () => {
  // Mock scrollIntoView
  const scrollMock = jest.fn();
  window.HTMLElement.prototype.scrollIntoView = scrollMock;

  render(
    <ChatProvider>
      <ChatWindow />
    </ChatProvider>
  );

  expect(screen.getByText(/Hello! I’m FreshersMate/i)).toBeInTheDocument();
});


// ----------------- ChatInput Component -----------------
describe('ChatInput Component', () => {
  test('Frontend_ChatInput_typing_and_sending_message_updates_context', async () => {
    render(
      <ChatProvider>
        <ChatInput />
      </ChatProvider>
    );

    const input = screen.getByPlaceholderText(/Type your message/i);
    fireEvent.change(input, { target: { value: 'Hello bot' } });
    expect(input.value).toBe('Hello bot');

    fireEvent.click(screen.getByRole('button', { name: /Send/i }));
    
    await waitFor(() => expect(input.value).toBe('')); // cleared after send
  });

  test('Frontend_ChatInput_multiple_messages', async () => {
    render(
      <ChatProvider>
        <ChatInput />
      </ChatProvider>
    );

    const input = screen.getByPlaceholderText(/Type your message/i);

    fireEvent.change(input, { target: { value: 'Message 1' } });
    fireEvent.click(screen.getByRole('button', { name: /Send/i }));

    fireEvent.change(input, { target: { value: 'Message 2' } });
    fireEvent.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => expect(input.value).toBe(''));
  });
});

// ----------------- ChatMessage Component -----------------
describe('ChatMessage Component', () => {
  test('Frontend_ChatMessage_renders_user_message_correctly', () => {
    render(<ChatMessage sender="user" text="Hi there!" />);
    expect(screen.getByText(/Hi there!/i)).toBeInTheDocument();
    expect(screen.getByText(/Hi there!/i).parentElement).toHaveClass('chatmessage__user');
  });

  test('Frontend_ChatMessage_renders_bot_message_correctly', () => {
    render(<ChatMessage sender="bot" text="Hello!" />);
    expect(screen.getByText(/Hello!/i).parentElement).toHaveClass('chatmessage__bot');
  });
});


// ----------------- UserProfile & AdminSettings -----------------
describe('UserProfile Component', () => {
  test('Frontend_UserProfile_renders_loading_initially', () => {
    render(<UserProfile />);
    expect(screen.getByText(/Loading profile/i)).toBeInTheDocument();
  });
});

// describe('AdminSettings Component', () => {
//   test('Frontend_AdminSettings_renders_loader_initially', () => {
//     render(<AdminSettings />);
//     expect(document.querySelector('.loader')).toBeInTheDocument();
//   });  

//   test('Frontend_AdminSettings_shows_error_on_fetch_failure', async () => {
//     // Mock token
//     jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('fake-token');
  
//     // Mock axios.get to fail
//     axios.get = jest.fn().mockRejectedValueOnce(new Error('Failed to fetch'));
  
//     render(<AdminSettings />);
  
//     // Wait for error message to appear
//     const errorMessage = await screen.findByText((content, element) =>
//       element.classList.contains('settings__message')
//     );
  
//     expect(errorMessage).toBeInTheDocument();
//   });
  