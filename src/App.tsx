import { Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import { recordVisit } from './lib/supabase';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';
export default function App(){useEffect(()=>{void recordVisit().catch(()=>undefined)},[]);return <Routes><Route element={<MainLayout/>}><Route index element={<Home/>}/><Route path="portfolio" element={<Portfolio/>}/><Route path="contact" element={<Contact/>}/><Route path="admin" element={<Admin/>}/><Route path="*" element={<NotFound/>}/></Route></Routes>}
