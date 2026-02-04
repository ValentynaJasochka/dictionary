import { Container, Navigation, StyledLink } from "./Layout.styled";
import { Outlet } from "react-router"
// import {  Outlet } from 'react-router-dom';
export const Layout = ({children}) => {

  return (
    <Container>
      <header>
          <Navigation>
            <StyledLink to="/english" >English</StyledLink >
            <StyledLink to="/polish" >Polish</StyledLink >
          </Navigation>
      </header>
      <main>
        {/* {children} */}
        <Outlet/>
          
        </main>
    </Container>
  );
};
