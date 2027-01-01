import { PageLayout, NavList } from "@primer/react";
import React from "react";

const Example = () => <PageLayout>
    <PageLayout.Pane position="start">
      <NavList>
        <NavList.Item defaultOpen={true} href="#">
          Item 1
          <NavList.SubNav>
            <NavList.Item href="#">Sub item 1</NavList.Item>
          </NavList.SubNav>
        </NavList.Item>
        <NavList.Item href="#">
          Item 2{
  /* NOTE: Don't nest SubNavs. For testing purposes only */
}
          <NavList.SubNav>
            <NavList.Item href="#">
              Sub item 1
              <NavList.SubNav>
                <NavList.Item href="#">
                  Sub item 1.1
                  <NavList.SubNav>
                    <NavList.Item href="#">Sub item 1.1.1</NavList.Item>
                    <NavList.Item href="#">
                      Sub item 1.1.2
                      <NavList.SubNav>
                        <NavList.Item href="#">Sub item 1.1.2.1</NavList.Item>
                        <NavList.Item href="#" aria-current="page">
                          Sub item 1.1.2.2
                        </NavList.Item>
                      </NavList.SubNav>
                    </NavList.Item>
                  </NavList.SubNav>
                </NavList.Item>
                <NavList.Item href="#">Sub item 1.2</NavList.Item>
              </NavList.SubNav>
            </NavList.Item>
            <NavList.Item href="#">Sub item 2</NavList.Item>
          </NavList.SubNav>
        </NavList.Item>
        <NavList.Item href="#">Item 3</NavList.Item>
      </NavList>
    </PageLayout.Pane>
    <PageLayout.Content />
  </PageLayout>;
export default Example;
