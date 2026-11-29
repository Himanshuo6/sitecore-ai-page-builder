// Generated from specs/components/testimonial.yaml by scripts/scaffold.mjs. Edit freely; rerun with --force to overwrite.
import React, { JSX } from 'react';
import {
  Field,
  ImageField,
  NextImage,
  Text,
} from '@sitecore-content-sdk/nextjs';

interface TestimonialFields {
  Quote: Field<string>;
  AuthorName: Field<string>;
  AuthorRole?: Field<string>;
  Portrait?: ImageField;
}

type TestimonialProps = {
  params: { [key: string]: string };
  fields: TestimonialFields;
};

export const Default = ({ params, fields }: TestimonialProps): JSX.Element => {
  if (!fields) {
    return <div className={`component testimonial ${params?.styles ?? ''}`}>Testimonial: datasource missing</div>;
  }
  return (
    <section className={`component testimonial ${params?.styles ?? ''}`} id={params?.RenderingIdentifier}>
      <div className="testimonial__quote"><Text tag="p" field={fields.Quote} /></div>
      <div className="testimonial__author-name"><Text field={fields.AuthorName} /></div>
      <div className="testimonial__author-role"><Text field={fields.AuthorRole} /></div>
      <div className="testimonial__portrait"><NextImage field={fields.Portrait} /></div>
    </section>
  );
};
