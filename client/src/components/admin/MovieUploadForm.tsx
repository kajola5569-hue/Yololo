import { useState } from 'react';
import { Movie } from '@/types/movie';
import { saveMovie, generateId } from '@/utils/api-storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';

interface MovieUploadFormProps {
  movie?: Movie | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const MovieUploadForm = ({ movie, onSuccess, onCancel }: MovieUploadFormProps) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState({
    title: movie?.title || '',
    poster: movie?.poster || '',
    downloadLink: movie?.downloadLink || '',
    genre: movie?.genre || '',
    releaseDate: movie?.releaseDate || '',
    stars: movie?.stars.join(', ') || '',
    runtime: movie?.runtime || '',
    rating: movie?.rating.toString() || '',
    category: movie?.category || '',
    description: movie?.description || '',
    popularity: movie?.popularity.toString() || '0'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setFormData(prev => ({ ...prev, poster: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const movieData: Movie = {
        id: movie?.id || '', // For new movies, use empty string (will be ignored by API)
        title: formData.title.trim(),
        poster: formData.poster,
        downloadLink: formData.downloadLink.trim(),
        genre: formData.genre.trim(),
        releaseDate: formData.releaseDate,
        stars: formData.stars.split(',').map(s => s.trim()).filter(Boolean),
        runtime: formData.runtime.trim(),
        rating: parseFloat(formData.rating) || 0,
        category: formData.category,
        description: formData.description.trim(),
        popularity: parseInt(formData.popularity) || 0,
        createdAt: movie?.createdAt || new Date().toISOString()
      };

      await saveMovie(movieData);
      toast({ title: movie ? "Movie updated successfully!" : "Movie added successfully!" });
      onSuccess();
    } catch (error) {
      toast({ title: "Failed to save movie", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 md:space-y-6 ${isMobile ? 'min-h-fit' : ''}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div>
          <Label htmlFor="title" className="text-sm">Movie Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            className={isMobile ? 'text-base' : ''}
            required
          />
        </div>

        <div>
          <Label htmlFor="genre" className="text-sm">Genre *</Label>
          <Input
            id="genre"
            value={formData.genre}
            onChange={(e) => handleInputChange('genre', e.target.value)}
            className={isMobile ? 'text-base' : ''}
            required
          />
        </div>

        <div>
          <Label htmlFor="category" className="text-sm">Category *</Label>
          <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
            <SelectTrigger className={isMobile ? 'text-base' : ''}>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent 
              className="z-[9999]" 
              position="popper" 
              sideOffset={8}
              align="start"
              avoidCollisions={true}
              collisionPadding={20}
            >
              <SelectItem value="drama">Drama</SelectItem>
              <SelectItem value="comedy">Comedy</SelectItem>
              <SelectItem value="action">Action</SelectItem>
              <SelectItem value="romance">Romance</SelectItem>
              <SelectItem value="thriller">Thriller</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="releaseDate" className="text-sm">Release Date *</Label>
          <Input
            id="releaseDate"
            type="date"
            value={formData.releaseDate}
            onChange={(e) => handleInputChange('releaseDate', e.target.value)}
            className={isMobile ? 'text-base' : ''}
            required
          />
        </div>

        <div>
          <Label htmlFor="runtime" className="text-sm">Runtime *</Label>
          <Input
            id="runtime"
            placeholder="e.g., 2h 30m"
            value={formData.runtime}
            onChange={(e) => handleInputChange('runtime', e.target.value)}
            className={isMobile ? 'text-base' : ''}
            required
          />
        </div>

        <div>
          <Label htmlFor="rating" className="text-sm">Rating (0-10) *</Label>
          <Input
            id="rating"
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={formData.rating}
            onChange={(e) => handleInputChange('rating', e.target.value)}
            className={isMobile ? 'text-base' : ''}
            required
          />
        </div>

        <div>
          <Label htmlFor="popularity" className="text-sm">Popularity Score</Label>
          <Input
            id="popularity"
            type="number"
            min="0"
            value={formData.popularity}
            onChange={(e) => handleInputChange('popularity', e.target.value)}
            className={isMobile ? 'text-base' : ''}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="stars" className="text-sm">Stars (comma separated) *</Label>
        <Input
          id="stars"
          placeholder="Actor 1, Actor 2, Actor 3"
          value={formData.stars}
          onChange={(e) => handleInputChange('stars', e.target.value)}
          className={isMobile ? 'text-base' : ''}
          required
        />
      </div>

      <div>
        <Label htmlFor="downloadLink" className="text-sm">Download Link *</Label>
        <Input
          id="downloadLink"
          type="url"
          placeholder="https://example.com/download-link"
          value={formData.downloadLink}
          onChange={(e) => handleInputChange('downloadLink', e.target.value)}
          className={isMobile ? 'text-base' : ''}
          required
        />
      </div>

      <div>
        <Label htmlFor="poster" className="text-sm">Movie Poster</Label>
        <Input
          id="poster"
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className={`mb-2 ${isMobile ? 'text-base' : ''}`}
        />
        {formData.poster && (
          <div className="mt-2">
            <img
              src={formData.poster}
              alt="Preview"
              className={isMobile ? 'w-24 h-32 object-cover rounded border' : 'w-32 h-40 object-cover rounded border'}
            />
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="description" className="text-sm">Description</Label>
        <Textarea
          id="description"
          rows={isMobile ? 3 : 4}
          placeholder="Movie description..."
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          className={isMobile ? 'text-base' : ''}
        />
      </div>

      <div className={`flex ${isMobile ? 'flex-col space-y-3 pt-4 border-t' : 'flex-row justify-end space-x-4'}`}>
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          className={`${isMobile ? 'w-full py-3 text-base' : 'w-auto'}`}
        >
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className={`${isMobile ? 'w-full py-3 text-base' : 'w-auto'}`}
        >
          {isSubmitting ? 'Saving...' : movie ? 'Update Movie' : 'Add Movie'}
        </Button>
      </div>
    </form>
  );
};

export default MovieUploadForm;