import React from 'react';
import { Link } from 'react-router-dom';

export default function ChangeList({
    // This allows the base admin/change_list.html equivalent content to render above this injection.
    children
}) {
    return (
        <React.Fragment>
            {/* {{block.super}} perfectly maps to wrapping children organically in React */}
            {children}

            {/* Custom Action Button */}
            <li>
                <Link to="/import_students" className="addlink px-3" style={{ backgroundColor: "#2563EB", color: "white" }}>
                    Import Students
                </Link>
            </li>
        </React.Fragment>
    );
}
